import { query, jalankanTransaksi } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { cariKategoriAktifBernama } from "@/lib/kategori";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// Memulihkan kategori dari sampah, beserta tugas yang ikut terhapus bersamanya.
// Ditolak jika sudah ada kategori aktif dengan nama yang sama.
async function pulihkanKategori(idPengguna, id) {
    const hasilKategori = await query(
        "SELECT nama FROM kategori WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NOT NULL",
        [id, idPengguna]
    );

    const kategori = hasilKategori.rows[0];

    if (!kategori) {
        return galat("Kategori tidak ditemukan di sampah", 404);
    }

    if ((await cariKategoriAktifBernama(idPengguna, kategori.nama)) !== null) {
        return galat("Sudah ada kategori aktif dengan nama yang sama. Ubah nama atau hapus kategori aktif itu dulu", 409);
    }

    const jumlahTugas = await jalankanTransaksi(async (client) => {
        await client.query("UPDATE kategori SET dihapus_pada = NULL, diubah_pada = NOW() WHERE id_kategori = $1", [id]);

        // Hanya tugas yang ikut terhapus karena kategori ini yang kembali.
        // Tugas yang dulu dihapus sendiri tetap di sampah.
        const hasilTugas = await client.query(
            `UPDATE tugas
             SET dihapus_pada = NULL, dihapus_bersama_kategori = FALSE, notifikasi_dibaca_tahap = NULL, diubah_pada = NOW()
             WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NOT NULL AND dihapus_bersama_kategori = TRUE`,
            [id, idPengguna]
        );

        return hasilTugas.rowCount;
    });

    const pesan =
        jumlahTugas > 0
            ? `Kategori dipulihkan bersama ${jumlahTugas} tugas`
            : "Kategori berhasil dipulihkan";

    return Response.json({ pesan });
}

// Memulihkan satu tugas yang dihapus sendiri. Tugas yang ikut terhapus bersama kategorinya
// tidak bisa dipulihkan sendiri, hanya bersama kategorinya (lihat pulihkanKategori).
// Ada tiga kemungkinan:
// 1. Kategorinya masih aktif: tugas kembali ke sana.
// 2. Kategorinya di sampah, tapi sudah ada kategori aktif bernama sama: tugas masuk ke kategori aktif itu.
// 3. Kategorinya di sampah dan tidak ada yang sama: kategori ikut dipulihkan (kosong), lalu tugas dimasukkan.
async function pulihkanTugas(idPengguna, id) {
    const hasilTugas = await query(
        `SELECT t.id_kategori, k.nama AS nama_kategori, (k.dihapus_pada IS NOT NULL) AS kategori_terhapus
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         WHERE t.id_tugas = $1 AND t.id_pengguna = $2 AND t.dihapus_pada IS NOT NULL
           AND t.dihapus_bersama_kategori = FALSE`,
        [id, idPengguna]
    );

    const tugas = hasilTugas.rows[0];

    if (!tugas) {
        return galat("Tugas tidak ditemukan di sampah", 404);
    }

    const idKategoriSama = tugas.kategori_terhapus
        ? await cariKategoriAktifBernama(idPengguna, tugas.nama_kategori)
        : null;

    let idKategoriTujuan = tugas.id_kategori;
    let pesan = "Tugas berhasil dipulihkan";

    await jalankanTransaksi(async (client) => {
        if (idKategoriSama) {
            idKategoriTujuan = idKategoriSama;
            pesan = `Tugas dipulihkan ke kategori "${tugas.nama_kategori}"`;
        } else if (tugas.kategori_terhapus) {
            await client.query("UPDATE kategori SET dihapus_pada = NULL, diubah_pada = NOW() WHERE id_kategori = $1", [
                tugas.id_kategori,
            ]);

            // Tugas lain di kategori ini tetap di sampah. Penandanya dilepas supaya mereka
            // tidak ikut kembali sendiri jika kategori ini suatu saat dihapus lalu dipulihkan lagi.
            await client.query(
                "UPDATE tugas SET dihapus_bersama_kategori = FALSE WHERE id_kategori = $1 AND dihapus_pada IS NOT NULL",
                [tugas.id_kategori]
            );

            pesan = `Tugas dipulihkan, kategori "${tugas.nama_kategori}" ikut dipulihkan`;
        }

        // Penanda notifikasi dibaca ikut direset.
        await client.query(
            `UPDATE tugas
             SET id_kategori = $1, dihapus_pada = NULL, dihapus_bersama_kategori = FALSE,
                 notifikasi_dibaca_tahap = NULL, diubah_pada = NOW()
             WHERE id_tugas = $2 AND id_pengguna = $3`,
            [idKategoriTujuan, id, idPengguna]
        );
    });

    return Response.json({ pesan });
}

// POST /api/sampah/restore: pulihkan satu item. Body: { jenis: "kategori" | "tugas", id }
export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const id = parseId(body.id);

    if (!id || (body.jenis !== "kategori" && body.jenis !== "tugas")) {
        return galat("Permintaan tidak valid", 400);
    }

    try {
        if (body.jenis === "kategori") {
            return await pulihkanKategori(pengguna.id_pengguna, id);
        }

        return await pulihkanTugas(pengguna.id_pengguna, id);
    } catch (error) {
        console.error("Gagal memulihkan dari sampah:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}