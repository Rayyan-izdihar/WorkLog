import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { DAFTAR_STATUS } from "@/lib/daftarPilihan";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// PATCH /api/tugas/[id]/status: ubah status tugas (Belum, Proses, Selesai).
//
// - Menjadi Selesai: selesai_pada diisi (jika belum terisi).
// - Keluar dari Selesai: selesai_pada dikosongkan.
// - Status berubah: penanda notifikasi dibaca dan dihapus direset.
// Pada UPDATE, nama kolom di sisi kanan (status, selesai_pada) selalu berarti nilai LAMA.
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
    const status = String(body.status ?? "");

    if (!DAFTAR_STATUS.includes(status)) {
        return galat("Status tidak valid", 400);
    }

    try {
        const hasil = await query(
            `UPDATE tugas
             SET status = $1::varchar,
                 selesai_pada = CASE WHEN $1::varchar = 'Selesai' THEN COALESCE(selesai_pada, NOW()) ELSE NULL END,
                 notifikasi_dibaca_tahap = CASE
                     WHEN status <> $1::varchar THEN NULL
                     ELSE notifikasi_dibaca_tahap
                 END,
                 notifikasi_dihapus_tahap = CASE
                     WHEN status <> $1::varchar THEN NULL
                     ELSE notifikasi_dihapus_tahap
                 END,
                 diubah_pada = NOW()
             WHERE id_tugas = $2 AND id_pengguna = $3 AND dihapus_pada IS NULL`,
            [status, id, pengguna.id_pengguna]
        );

        if (hasil.rowCount === 0) {
            return galat("Tugas tidak ditemukan", 404);
        }

        return Response.json({ pesan: `Status diubah menjadi ${status}` });
    } catch (error) {
        console.error("Gagal mengubah status tugas:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
