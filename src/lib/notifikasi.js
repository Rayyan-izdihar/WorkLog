import { query } from "@/lib/db";

// Notifikasi dihitung langsung dari tabel tugas (tidak ada tabel notifikasi).
// CURRENT_DATE mengikuti tanggal WITA (lihat lib/db.js).
const SQL_TAHAP = `CASE
    WHEN t.deadline < CURRENT_DATE THEN 'terlambat'
    WHEN t.deadline = CURRENT_DATE THEN 'hari_ini'
    ELSE 'besok'
END`;

// Saat notifikasi tahap ini mulai berlaku (pukul 00.00), atau saat tugas dibuat jika lebih baru.
const SQL_WAKTU = `GREATEST(
    (CASE
        WHEN t.deadline < CURRENT_DATE THEN t.deadline + 1
        WHEN t.deadline = CURRENT_DATE THEN t.deadline
        ELSE t.deadline - 1
    END)::timestamptz,
    t.dibuat_pada
)`;

// Tugas aktif, belum selesai, dan deadline paling lambat besok.
const SQL_SYARAT = `t.dihapus_pada IS NULL AND k.dihapus_pada IS NULL
    AND t.status <> 'Selesai' AND t.deadline <= CURRENT_DATE + 1`;

// Yang terbaru di atas. Jika waktunya sama, deadline lebih dulu di atas.
// Notifikasi yang dihapus pada tahap ini tidak ditampilkan.
export async function ambilNotifikasi(idPengguna) {
    const hasil = await query(
        `SELECT t.id_tugas, t.judul, f.nama AS nama_folder, k.nama AS nama_kategori,
                ${SQL_TAHAP} AS tahap,
                (CURRENT_DATE - t.deadline) AS hari_terlambat,
                ${SQL_WAKTU} AS waktu,
                (${SQL_TAHAP}) IS DISTINCT FROM t.notifikasi_dibaca_tahap AS belum_dibaca
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE t.id_pengguna = $1 AND ${SQL_SYARAT}
           AND (${SQL_TAHAP}) IS DISTINCT FROM t.notifikasi_dihapus_tahap
         ORDER BY waktu DESC, t.deadline, t.judul`,
        [idPengguna]
    );

    return hasil.rows;
}

// Menyimpan tahap saat ini sebagai "sudah dibaca". idTugas null berarti semua notifikasi.
export async function tandaiDibaca(idPengguna, idTugas = null) {
    await query(
        `UPDATE tugas t
         SET notifikasi_dibaca_tahap = ${SQL_TAHAP}
         FROM kategori k
         WHERE k.id_kategori = t.id_kategori AND t.id_pengguna = $1
           AND ($2::int IS NULL OR t.id_tugas = $2) AND ${SQL_SYARAT}`,
        [idPengguna, idTugas]
    );
}

// Menyembunyikan notifikasi tahap saat ini (tugasnya tetap ada). idTugas null berarti semua notifikasi.
export async function hapusNotifikasi(idPengguna, idTugas = null) {
    await query(
        `UPDATE tugas t
         SET notifikasi_dihapus_tahap = ${SQL_TAHAP}
         FROM kategori k
         WHERE k.id_kategori = t.id_kategori AND t.id_pengguna = $1
           AND ($2::int IS NULL OR t.id_tugas = $2) AND ${SQL_SYARAT}`,
        [idPengguna, idTugas]
    );
}
