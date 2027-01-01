import { z } from "zod";
import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { DAFTAR_STATUS } from "@/lib/daftarPilihan";
import { isKategoriMilik } from "@/lib/kategori";
import { skemaTugas, hapusTugasKeSampah } from "@/lib/tugas";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// PATCH /api/tugas/[id]: simpan seluruh isian dari mode edit, termasuk status dan kategori.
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

    const hasil = skemaTugas.extend({ status: z.enum(DAFTAR_STATUS, { error: "Status tidak valid" }) }).safeParse({
        judul: String(body.judul ?? ""),
        deskripsi: String(body.deskripsi ?? ""),
        id_kategori: String(body.id_kategori ?? ""),
        status: String(body.status ?? ""),
        prioritas: String(body.prioritas ?? ""),
        level: String(body.level ?? ""),
        deadline: String(body.deadline ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { judul, deskripsi, id_kategori, status, prioritas, level, deadline } = hasil.data;

    try {
        // Tugas milik pengguna lain (atau yang sudah di sampah) dijawab "tidak ditemukan".
        const lama = await query(
            `SELECT TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline, TO_CHAR(dibuat_pada, 'YYYY-MM-DD') AS dibuat
             FROM tugas WHERE id_tugas = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL`,
            [id, pengguna.id_pengguna]
        );

        if (lama.rowCount === 0) {
            return galat("Tugas tidak ditemukan", 404);
        }

        // Batas tanggal hanya diperiksa jika deadline diubah.
        if (deadline !== lama.rows[0].deadline && deadline < lama.rows[0].dibuat) {
            return galat("Deadline tidak boleh sebelum tanggal tugas dibuat", 400);
        }

        if (!(await isKategoriMilik(pengguna.id_pengguna, id_kategori))) {
            return galat("Kategori tidak ditemukan", 404);
        }

        // Di sisi kanan, "deadline" dan "status" masih nilai LAMA.
        await query(
            `UPDATE tugas
             SET judul = $1, deskripsi = $2, prioritas = $3, level = $4, deadline = $5::date, id_kategori = $6,
                 status = $7::varchar,
                 selesai_pada = CASE WHEN $7::varchar = 'Selesai' THEN COALESCE(selesai_pada, NOW()) ELSE NULL END,
                 notifikasi_dibaca_tahap = CASE
                     WHEN deadline <> $5::date OR status <> $7::varchar THEN NULL
                     ELSE notifikasi_dibaca_tahap
                 END,
                 notifikasi_dihapus_tahap = CASE
                     WHEN deadline <> $5::date OR status <> $7::varchar THEN NULL
                     ELSE notifikasi_dihapus_tahap
                 END,
                 diubah_pada = NOW()
             WHERE id_tugas = $8 AND id_pengguna = $9`,
            [judul, deskripsi || null, prioritas, level || null, deadline, id_kategori, status, id, pengguna.id_pengguna]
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
