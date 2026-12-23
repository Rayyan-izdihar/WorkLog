import { query, jalankanTransaksi } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { skemaFolder, isNamaFolderDipakai, isFolderMilik } from "@/lib/folder";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// PATCH /api/folder/[id]: ubah nama folder dan/atau sematkan atau lepas sematannya.
// Body: { nama } atau { disematkan: true/false } (boleh keduanya).
export async function PATCH(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Folder tidak ditemukan", 404);
    }

    const body = await bacaBodyJson(request);
    const mengubahNama = body.nama !== undefined;
    const mengubahSemat = typeof body.disematkan === "boolean";

    if (!mengubahNama && !mengubahSemat) {
        return galat("Tidak ada yang diubah", 400);
    }

    let nama = null;

    if (mengubahNama) {
        const hasil = skemaFolder.safeParse({ nama: String(body.nama ?? "") });

        if (!hasil.success) {
            return galat(hasil.error.issues[0].message, 400);
        }

        nama = hasil.data.nama;
    }

    try {
        // Folder milik pengguna lain dijawab "tidak ditemukan", supaya keberadaannya tidak bisa ditebak.
        if (!(await isFolderMilik(pengguna.id_pengguna, id))) {
            return galat("Folder tidak ditemukan", 404);
        }

        if (mengubahNama && (await isNamaFolderDipakai(pengguna.id_pengguna, nama, id))) {
            return galat("Nama folder sudah dipakai", 409);
        }

        // COALESCE: nilai yang tidak dikirim (null) dibiarkan seperti semula.
        await query(
            `UPDATE folder
             SET nama = COALESCE($1, nama), disematkan = COALESCE($2, disematkan), diubah_pada = NOW()
             WHERE id_folder = $3 AND id_pengguna = $4`,
            [nama, mengubahSemat ? body.disematkan : null, id, pengguna.id_pengguna]
        );

        let pesan = "Nama folder berhasil diubah";

        if (!mengubahNama) {
            pesan = body.disematkan ? "Folder disematkan" : "Sematan folder dilepas";
        }

        return Response.json({ pesan });
    } catch (error) {
        console.error("Gagal mengubah folder:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}

// DELETE /api/folder/[id]: hapus folder. Foldernya dihapus permanen, sedangkan semua kategori di dalamnya
// (beserta tugasnya) dipindahkan ke sampah. Di sampah yang tampil adalah kategorinya, bukan foldernya.
// Nama folder dicatat di tiap kategori (nama_folder_asal) supaya folder bisa dibuat ulang saat dipulihkan.
export async function DELETE(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Folder tidak ditemukan", 404);
    }

    try {
        // Semua perubahan ini harus berhasil bersamaan, jadi dibungkus transaksi.
        const hasil = await jalankanTransaksi(async (client) => {
            const hasilFolder = await client.query("SELECT nama FROM folder WHERE id_folder = $1 AND id_pengguna = $2", [
                id,
                pengguna.id_pengguna,
            ]);

            const folder = hasilFolder.rows[0];

            if (!folder) {
                return null;
            }

            // Tugas aktif di kategori folder ini masuk sampah lebih dulu, sebelum kategorinya.
            const hasilTugas = await client.query(
                `UPDATE tugas SET dihapus_pada = NOW(), dihapus_bersama_kategori = TRUE
                 WHERE dihapus_pada IS NULL
                   AND id_kategori IN (SELECT id_kategori FROM kategori WHERE id_folder = $1 AND dihapus_pada IS NULL)`,
                [id]
            );

            const hasilKategori = await client.query(
                "UPDATE kategori SET dihapus_pada = NOW() WHERE id_folder = $1 AND dihapus_pada IS NULL",
                [id]
            );

            // Semua kategori folder ini (termasuk yang lebih dulu di sampah) mencatat nama folder terakhirnya.
            await client.query("UPDATE kategori SET nama_folder_asal = $1 WHERE id_folder = $2", [folder.nama, id]);

            // Kolom id_folder di kategori otomatis menjadi NULL (ON DELETE SET NULL).
            await client.query("DELETE FROM folder WHERE id_folder = $1", [id]);

            return { jumlahKategori: hasilKategori.rowCount, jumlahTugas: hasilTugas.rowCount };
        });

        if (!hasil) {
            return galat("Folder tidak ditemukan", 404);
        }

        const pesan =
            hasil.jumlahKategori > 0
                ? `Folder dihapus. ${hasil.jumlahKategori} kategori dan ${hasil.jumlahTugas} tugas dipindahkan ke sampah`
                : "Folder berhasil dihapus";

        return Response.json({ pesan });
    } catch (error) {
        console.error("Gagal menghapus folder:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
