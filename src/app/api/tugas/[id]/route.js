import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { isKategoriMilik } from "@/lib/kategori";
import { skemaTugas, isTugasMilik, hapusTugasKeSampah } from "@/lib/tugas";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// PATCH /api/tugas/[id]: ubah judul, deskripsi, kategori, level, dan deadline.
// Status diubah lewat /api/tugas/[id]/status.
export async function PATCH(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Tugas tidak ditemukan", 404);
    }

    const body = await bacaBodyJson(request);

    const hasil = skemaTugas.safeParse({
        judul: String(body.judul ?? ""),
        deskripsi: String(body.deskripsi ?? ""),
        id_kategori: String(body.id_kategori ?? ""),
        level: String(body.level ?? ""),
        deadline: String(body.deadline ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { judul, deskripsi, id_kategori, level, deadline } = hasil.data;

    try {
        // Tugas milik pengguna lain (atau yang sudah di sampah) dijawab "tidak ditemukan".
        if (!(await isTugasMilik(pengguna.id_pengguna, id))) {
            return galat("Tugas tidak ditemukan", 404);
        }

        // Memindahkan tugas ke kategori lain hanya boleh ke kategori aktif milik sendiri.
        if (!(await isKategoriMilik(pengguna.id_pengguna, id_kategori))) {
            return galat("Kategori tidak ditemukan", 404);
        }

        // Di sisi kanan, "deadline" masih nilai LAMA. Jika berubah, penanda notifikasi dibaca direset.
        await query(
            `UPDATE tugas
             SET judul = $1, deskripsi = $2, id_kategori = $3, level = $4, deadline = $5::date, diubah_pada = NOW(),
                 notifikasi_dibaca_tahap = CASE WHEN deadline <> $5::date THEN NULL ELSE notifikasi_dibaca_tahap END
             WHERE id_tugas = $6 AND id_pengguna = $7`,
            [judul, deskripsi || null, id_kategori, level || null, deadline, id, pengguna.id_pengguna]
        );

        return Response.json({ pesan: "Tugas berhasil diperbarui" });
    } catch (error) {
        console.error("Gagal mengubah tugas:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}

// DELETE /api/tugas/[id]: pindahkan tugas ke sampah (soft delete).
// dihapus_bersama_kategori tetap FALSE, karena tugas ini dihapus sendiri, bukan karena kategorinya.
export async function DELETE(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Tugas tidak ditemukan", 404);
    }

    try {
        const jumlah = await hapusTugasKeSampah(pengguna.id_pengguna, [id]);

        if (jumlah === 0) {
            return galat("Tugas tidak ditemukan", 404);
        }

        return Response.json({ pesan: "Tugas dipindahkan ke sampah" });
    } catch (error) {
        console.error("Gagal menghapus tugas:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}