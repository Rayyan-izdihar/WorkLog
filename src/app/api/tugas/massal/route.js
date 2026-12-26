import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { hapusTugasKeSampah } from "@/lib/tugas";
import { bacaBodyJson, galat, parseDaftarId, parseId } from "@/lib/respons";

// PATCH /api/tugas/massal: pindahkan banyak tugas ke satu kategori. Body: { ids: [...], id_kategori }
export async function PATCH(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const daftarId = parseDaftarId(body.ids);
    const idKategori = parseId(body.id_kategori);

    if (daftarId.length === 0) {
        return galat("Pilih minimal satu tugas", 400);
    }

    if (!idKategori) {
        return galat("Kategori tujuan wajib dipilih", 400);
    }

    try {
        const hasilKategori = await query(
            "SELECT nama FROM kategori WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL",
            [idKategori, pengguna.id_pengguna]
        );

        if (!hasilKategori.rows[0]) {
            return galat("Kategori tujuan tidak ditemukan", 404);
        }

        // Satu perintah UPDATE: semua tugas berpindah, atau tidak ada sama sekali.
        const hasil = await query(
            `UPDATE tugas SET id_kategori = $1, diubah_pada = NOW()
             WHERE id_tugas = ANY($2::int[]) AND id_pengguna = $3 AND dihapus_pada IS NULL`,
            [idKategori, daftarId, pengguna.id_pengguna]
        );

        if (hasil.rowCount === 0) {
            return galat("Tugas tidak ditemukan", 404);
        }

        return Response.json({ pesan: `${hasil.rowCount} tugas dipindahkan ke kategori "${hasilKategori.rows[0].nama}"` });
    } catch (error) {
        console.error("Gagal memindahkan tugas:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}

// DELETE /api/tugas/massal: pindahkan banyak tugas ke sampah. Body: { ids: [...] }
export async function DELETE(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const daftarId = parseDaftarId(body.ids);

    if (daftarId.length === 0) {
        return galat("Pilih minimal satu tugas", 400);
    }

    try {
        const jumlah = await hapusTugasKeSampah(pengguna.id_pengguna, daftarId);

        if (jumlah === 0) {
            return galat("Tugas tidak ditemukan", 404);
        }

        return Response.json({ pesan: `${jumlah} tugas dipindahkan ke sampah` });
    } catch (error) {
        console.error("Gagal menghapus tugas:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
