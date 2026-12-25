import { query, jalankanTransaksi } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { skemaKategori, isKategoriKembar, isKategoriMilik } from "@/lib/kategori";
import { isFolderMilik } from "@/lib/folder";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// PATCH /api/kategori/[id]: ubah nama, deskripsi, warna, dan folder kategori.
export async function PATCH(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Kategori tidak ditemukan", 404);
    }

    const body = await bacaBodyJson(request);

    const hasil = skemaKategori.safeParse({
        nama: String(body.nama ?? ""),
        deskripsi: String(body.deskripsi ?? ""),
        warna: String(body.warna ?? ""),
        id_folder: String(body.id_folder ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { nama, deskripsi, warna, id_folder } = hasil.data;

    try {
        // Kategori milik pengguna lain (atau yang sudah di sampah) dijawab "tidak ditemukan",
        // supaya orang luar tidak bisa menebak keberadaannya.
        if (!(await isKategoriMilik(pengguna.id_pengguna, id))) {
            return galat("Kategori tidak ditemukan", 404);
        }

        if (await isKategoriKembar(pengguna.id_pengguna, nama, warna, id)) {
            return galat("Kategori dengan nama dan warna yang sama sudah ada", 409);
        }

        if (id_folder && !(await isFolderMilik(pengguna.id_pengguna, id_folder))) {
            return galat("Folder tidak ditemukan", 404);
        }

        await query(
            `UPDATE kategori
             SET nama = $1, deskripsi = $2, warna = $3, id_folder = $4, diubah_pada = NOW()
             WHERE id_kategori = $5 AND id_pengguna = $6`,
            [nama, deskripsi || null, warna, id_folder, id, pengguna.id_pengguna]
        );

        return Response.json({ pesan: "Kategori berhasil diperbarui" });
    } catch (error) {
        console.error("Gagal mengubah kategori:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}

// DELETE /api/kategori/[id]: pindahkan kategori ke sampah (soft delete).
// Semua tugas aktif di dalamnya ikut masuk sampah dan ditandai dihapus_bersama_kategori.
// Nama foldernya dicatat (nama_folder_asal) supaya letak asalnya tetap diketahui walau folder dihapus kemudian.
export async function DELETE(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Kategori tidak ditemukan", 404);
    }

    try {
        // Dua perubahan ini harus berhasil bersamaan, jadi dibungkus transaksi.
        const hasil = await jalankanTransaksi(async (client) => {
            const hasilKategori = await client.query(
                `UPDATE kategori
                 SET dihapus_pada = NOW(),
                     nama_folder_asal = (SELECT f.nama FROM folder f WHERE f.id_folder = kategori.id_folder)
                 WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL`,
                [id, pengguna.id_pengguna]
            );

            if (hasilKategori.rowCount === 0) {
                return null;
            }

            const hasilTugas = await client.query(
                `UPDATE tugas SET dihapus_pada = NOW(), dihapus_bersama_kategori = TRUE
                 WHERE id_kategori = $1 AND dihapus_pada IS NULL`,
                [id]
            );

            return { jumlahTugas: hasilTugas.rowCount };
        });

        if (!hasil) {
            return galat("Kategori tidak ditemukan", 404);
        }

        const pesan =
            hasil.jumlahTugas > 0
                ? `Kategori dipindahkan ke sampah bersama ${hasil.jumlahTugas} tugas`
                : "Kategori dipindahkan ke sampah";

        return Response.json({ pesan });
    } catch (error) {
        console.error("Gagal menghapus kategori:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}