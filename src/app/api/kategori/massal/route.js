import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { hapusKategoriKeSampah } from "@/lib/kategori";
import { bacaBodyJson, galat, parseDaftarId, parseId } from "@/lib/respons";

// PATCH /api/kategori/massal: pindahkan banyak kategori ke satu folder.
// Body: { ids: [...], id_folder }. id_folder kosong (null atau "") berarti "Tanpa folder".
export async function PATCH(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const daftarId = parseDaftarId(body.ids);
    const tanpaFolder = body.id_folder === null || body.id_folder === undefined || body.id_folder === "";
    const idFolder = tanpaFolder ? null : parseId(body.id_folder);

    if (daftarId.length === 0) {
        return galat("Pilih minimal satu kategori", 400);
    }

    if (!tanpaFolder && !idFolder) {
        return galat("Folder tujuan tidak valid", 400);
    }

    try {
        let namaFolder = "Tanpa folder";

        if (idFolder) {
            const hasilFolder = await query("SELECT nama FROM folder WHERE id_folder = $1 AND id_pengguna = $2", [
                idFolder,
                pengguna.id_pengguna,
            ]);

            if (!hasilFolder.rows[0]) {
                return galat("Folder tujuan tidak ditemukan", 404);
            }

            namaFolder = hasilFolder.rows[0].nama;
        }

        // Nama dan warna kategori tidak berubah, jadi tidak ada bentrok walau beda folder.
        const hasil = await query(
            `UPDATE kategori SET id_folder = $1, diubah_pada = NOW()
             WHERE id_kategori = ANY($2::int[]) AND id_pengguna = $3 AND dihapus_pada IS NULL`,
            [idFolder, daftarId, pengguna.id_pengguna]
        );

        if (hasil.rowCount === 0) {
            return galat("Kategori tidak ditemukan", 404);
        }

        const tujuan = idFolder ? `folder "${namaFolder}"` : "Tanpa folder";

        return Response.json({ pesan: `${hasil.rowCount} kategori dipindahkan ke ${tujuan}` });
    } catch (error) {
        console.error("Gagal memindahkan kategori:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}

// DELETE /api/kategori/massal: pindahkan banyak kategori (beserta tugasnya) ke sampah. Body: { ids: [...] }
export async function DELETE(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const daftarId = parseDaftarId(body.ids);

    if (daftarId.length === 0) {
        return galat("Pilih minimal satu kategori", 400);
    }

    try {
        const hasil = await hapusKategoriKeSampah(pengguna.id_pengguna, daftarId);

        if (hasil.jumlahKategori === 0) {
            return galat("Kategori tidak ditemukan", 404);
        }

        return Response.json({
            pesan: `${hasil.jumlahKategori} kategori dan ${hasil.jumlahTugas} tugas dipindahkan ke sampah`,
        });
    } catch (error) {
        console.error("Gagal menghapus kategori:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
