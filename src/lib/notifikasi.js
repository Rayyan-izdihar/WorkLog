import { query } from "@/lib/db";

// Notifikasi dihitung langsung dari tabel tugas (tidak ada tabel notifikasi).
// CURRENT_DATE mengikuti tanggal WITA (lihat lib/db.js).
const SQL_TAHAP = `CASE
    WHEN t.deadline < CURRENT_DATE THEN 'terlambat'
    WHEN t.deadline = CURRENT_DATE THEN 'hari_ini'
    ELSE 'besok'
END`;

// Tugas aktif, belum selesai, dan deadline paling lambat besok.
const SQL_SYARAT = `t.dihapus_pada IS NULL AND k.dihapus_pada IS NULL
    AND t.status <> 'Selesai' AND t.deadline <= CURRENT_DATE + 1`;

// Urutan deadline menaik otomatis menghasilkan: terlambat, hari ini, lalu besok.
export async function ambilNotifikasi(idPengguna) {
    const hasil = await query(
        `SELECT t.id_tugas, t.judul, f.nama AS nama_folder, k.nama AS nama_kategori,
                ${SQL_TAHAP} AS tahap,
                (CURRENT_DATE - t.deadline) AS hari_terlambat,
                (${SQL_TAHAP}) IS DISTINCT FROM t.notifikasi_dibaca_tahap AS belum_dibaca
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE t.id_pengguna = $1 AND ${SQL_SYARAT}
         ORDER BY t.deadline, t.judul`,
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
