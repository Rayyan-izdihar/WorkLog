import { query, jalankanTransaksi } from "@/lib/db";
import { cariKategoriAktifSama } from "@/lib/kategori";
import { siapkanFolderPemulihan } from "@/lib/folder";

// Hasil fungsi di bawah: { ok: false, pesan, status } jika gagal, atau { ok: true, pesan, ...rincian }.

// Memulihkan kategori dari sampah.
// - Ada kategori aktif dengan nama dan warna yang sama: digabung ke kategori itu.
// - Tidak ada: kategori kembali ke foldernya (folder dibuat ulang jika sudah tidak ada).
// Tugas yang ikut terhapus bersama kategori ini ikut kembali.
export async function pulihkanKategori(idPengguna, id) {
    const hasilKategori = await query(
        `SELECT nama, warna, id_folder, nama_folder_asal FROM kategori
         WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NOT NULL`,
        [id, idPengguna]
    );

    const kategori = hasilKategori.rows[0];

    if (!kategori) {
        return { ok: false, pesan: "Kategori tidak ditemukan di sampah", status: 404 };
    }

    const idSama = await cariKategoriAktifSama(idPengguna, kategori.nama, kategori.warna);

    const hasil = await jalankanTransaksi(async (client) => {
        let idTujuan = idSama;
        let namaFolderBaru = null;

        if (!idSama) {
            const folder = await siapkanFolderPemulihan(client, idPengguna, kategori);
            idTujuan = id;
            namaFolderBaru = folder.namaFolderBaru;

            await client.query(
                `UPDATE kategori
                 SET dihapus_pada = NULL, id_folder = $2, nama_folder_asal = NULL, diubah_pada = NOW()
                 WHERE id_kategori = $1`,
                [id, folder.idFolder]
            );
        }

        const hasilTugas = await client.query(
            `UPDATE tugas
             SET id_kategori = $1, dihapus_pada = NULL, dihapus_bersama_kategori = FALSE,
                 notifikasi_dibaca_tahap = NULL, notifikasi_dihapus_tahap = NULL, diubah_pada = NOW()
             WHERE id_kategori = $2 AND id_pengguna = $3 AND dihapus_pada IS NOT NULL AND dihapus_bersama_kategori = TRUE`,
            [idTujuan, id, idPengguna]
        );

        if (idSama) {
            // Tugas yang dulu dihapus sendiri tetap di sampah, hanya kategorinya berpindah.
            // Ini harus lebih dulu, supaya tidak ikut terhapus bersama kategori lama.
            await client.query("UPDATE tugas SET id_kategori = $1 WHERE id_kategori = $2", [idSama, id]);
            await client.query("DELETE FROM kategori WHERE id_kategori = $1", [id]);
        }

        return { jumlahTugas: hasilTugas.rowCount, namaFolderBaru, idTujuan };
    });

    const keteranganTugas = hasil.jumlahTugas > 0 ? ` (${hasil.jumlahTugas} tugas dipulihkan)` : "";
    let pesan = idSama
        ? `Digabungkan ke kategori "${kategori.nama}"${keteranganTugas}`
        : hasil.jumlahTugas > 0
          ? `Kategori dipulihkan bersama ${hasil.jumlahTugas} tugas`
          : "Kategori berhasil dipulihkan";

    if (hasil.namaFolderBaru) {
        pesan += `. Folder "${hasil.namaFolderBaru}" dibuat ulang`;
    }

    return {
        ok: true,
        pesan,
        digabung: Boolean(idSama),
        jumlahTugas: hasil.jumlahTugas,
        namaFolderBaru: hasil.namaFolderBaru,
        idKategori: hasil.idTujuan,
    };
}

// Memulihkan satu tugas yang dihapus sendiri. Tugas lain yang ikut terhapus bersama kategorinya tidak ikut.
// - Kategorinya masih aktif: tugas kembali ke sana.
// - Kategorinya di sampah dan ada kategori aktif dengan nama dan warna sama: tugas masuk ke kategori itu.
// - Kategorinya di sampah dan tidak ada yang sama: dibuat salinan aktif kategori itu (kategori aslinya tetap di sampah).
export async function pulihkanTugas(idPengguna, id) {
    const hasilTugas = await query(
        `SELECT t.id_kategori, k.nama AS nama_kategori, k.warna, k.deskripsi, k.id_folder, k.nama_folder_asal,
                (k.dihapus_pada IS NOT NULL) AS kategori_terhapus
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         WHERE t.id_tugas = $1 AND t.id_pengguna = $2 AND t.dihapus_pada IS NOT NULL
           AND t.dihapus_bersama_kategori = FALSE`,
        [id, idPengguna]
    );

    const tugas = hasilTugas.rows[0];

    if (!tugas) {
        return { ok: false, pesan: "Tugas tidak ditemukan di sampah", status: 404 };
    }

    const idSama = tugas.kategori_terhapus
        ? await cariKategoriAktifSama(idPengguna, tugas.nama_kategori, tugas.warna)
        : null;

    let pesan = "Tugas berhasil dipulihkan";
    let namaFolderBaru = null;

    await jalankanTransaksi(async (client) => {
        let idTujuan = tugas.id_kategori;

        if (idSama) {
            idTujuan = idSama;
            pesan = `Tugas dipulihkan ke kategori "${tugas.nama_kategori}"`;
        } else if (tugas.kategori_terhapus) {
            const folder = await siapkanFolderPemulihan(client, idPengguna, tugas);
            namaFolderBaru = folder.namaFolderBaru;

            const hasilBaru = await client.query(
                `INSERT INTO kategori (id_pengguna, id_folder, nama, deskripsi, warna)
                 VALUES ($1, $2, $3, $4, $5) RETURNING id_kategori`,
                [idPengguna, folder.idFolder, tugas.nama_kategori, tugas.deskripsi, tugas.warna]
            );

            idTujuan = hasilBaru.rows[0].id_kategori;
            pesan = `Tugas dipulihkan, kategori "${tugas.nama_kategori}" dibuat ulang`;
        }

        await client.query(
            `UPDATE tugas
             SET id_kategori = $1, dihapus_pada = NULL, dihapus_bersama_kategori = FALSE,
                 notifikasi_dibaca_tahap = NULL, notifikasi_dihapus_tahap = NULL, diubah_pada = NOW()
             WHERE id_tugas = $2 AND id_pengguna = $3`,
            [idTujuan, id, idPengguna]
        );

        // Kategori asal di sampah yang sudah tidak punya tugas lagi ikut dibersihkan.
        if (tugas.kategori_terhapus) {
            await client.query(
                `DELETE FROM kategori k
                 WHERE k.id_kategori = $1 AND NOT EXISTS (SELECT 1 FROM tugas t WHERE t.id_kategori = k.id_kategori)`,
                [tugas.id_kategori]
            );
        }
    });

    if (namaFolderBaru) {
        pesan += `. Folder "${namaFolderBaru}" dibuat ulang`;
    }

    return { ok: true, pesan, namaFolderBaru };
}

// Menghapus PERMANEN kategori dan tugas di sampah. Tugas yang masih ada di dalam kategori ikut terhapus
// (baik yang ikut terhapus bersama kategori maupun yang dihapus sendiri). Tidak bisa dibatalkan.
// Hasil: { jumlahKategori, jumlahTugas }.
export async function hapusPermanen(idPengguna, daftarIdKategori, daftarIdTugas) {
    return jalankanTransaksi(async (client) => {
        const hasilTugas = await client.query(
            `DELETE FROM tugas
             WHERE id_tugas = ANY($1::int[]) AND id_pengguna = $2 AND dihapus_pada IS NOT NULL`,
            [daftarIdTugas, idPengguna]
        );

        // Sisa tugas di kategori yang akan dihapus dihitung dulu, karena akan ikut terhapus.
        const hasilSisa = await client.query(
            `SELECT COUNT(*)::int AS jumlah FROM tugas
             WHERE id_kategori IN (SELECT id_kategori FROM kategori
                                   WHERE id_kategori = ANY($1::int[]) AND id_pengguna = $2 AND dihapus_pada IS NOT NULL)`,
            [daftarIdKategori, idPengguna]
        );

        const hasilKategori = await client.query(
            `DELETE FROM kategori
             WHERE id_kategori = ANY($1::int[]) AND id_pengguna = $2 AND dihapus_pada IS NOT NULL`,
            [daftarIdKategori, idPengguna]
        );

        return {
            jumlahKategori: hasilKategori.rowCount,
            jumlahTugas: hasilTugas.rowCount + hasilSisa.rows[0].jumlah,
        };
    });
}
