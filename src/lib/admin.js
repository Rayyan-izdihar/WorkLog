import { query } from "@/lib/db";

// Angka agregat saja: admin tidak melihat isi tugas pengguna.
export async function ambilStatistikAdmin() {
    const [pengguna, tugas, saran] = await Promise.all([
        query(`SELECT COUNT(*)::int AS total,
                      COUNT(*) FILTER (WHERE aktif)::int AS aktif,
                      COUNT(*) FILTER (WHERE dibuat_pada >= NOW() - INTERVAL '30 days')::int AS baru,
                      COUNT(*) FILTER (WHERE login_terakhir >= NOW() - INTERVAL '7 days')::int AS masuk
               FROM pengguna WHERE peran = 'user'`),
        query(`SELECT COUNT(*)::int AS total,
                      COUNT(*) FILTER (WHERE t.status = 'Selesai')::int AS selesai
               FROM tugas t
               JOIN kategori k ON k.id_kategori = t.id_kategori
               WHERE t.dihapus_pada IS NULL AND k.dihapus_pada IS NULL`),
        query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE menarik)::int AS menarik FROM saran`),
    ]);

    return { pengguna: pengguna.rows[0], tugas: tugas.rows[0], saran: saran.rows[0] };
}

// daftarPeran: peran yang boleh dilihat. Urutan: peran tertinggi dulu, lalu pendaftar terbaru.
export async function ambilDaftarPengguna(daftarPeran) {
    const hasil = await query(
        `SELECT p.id_pengguna, p.nama, p.email, p.peran, p.aktif,
                to_char(p.dibuat_pada, 'YYYY-MM-DD') AS tanggal_daftar,
                to_char(p.login_terakhir, 'YYYY-MM-DD HH24:MI') AS login_terakhir,
                (SELECT COUNT(*)::int
                 FROM tugas t
                 JOIN kategori k ON k.id_kategori = t.id_kategori
                 WHERE t.id_pengguna = p.id_pengguna
                   AND t.dihapus_pada IS NULL AND k.dihapus_pada IS NULL) AS jumlah_tugas
         FROM pengguna p
         WHERE p.peran = ANY($1)
         ORDER BY CASE p.peran WHEN 'superadmin' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END,
                  p.dibuat_pada DESC, p.id_pengguna DESC`,
        [daftarPeran]
    );

    return hasil.rows;
}

// Data rincian untuk dashboard admin. Hanya data akun dan saran, tanpa isi tugas.
export async function ambilRincianAdmin() {
    const [bulanan, keaktifan, lamaTidakMasuk, jenisSaran] = await Promise.all([
        // Pendaftaran 6 bulan terakhir, termasuk bulan yang kosong.
        query(`SELECT to_char(b.awal, 'YYYY-MM') AS bulan, COUNT(p.id_pengguna)::int AS jumlah
               FROM generate_series(date_trunc('month', CURRENT_DATE) - INTERVAL '5 months',
                                    date_trunc('month', CURRENT_DATE), INTERVAL '1 month') AS b(awal)
               LEFT JOIN pengguna p ON p.peran = 'user' AND date_trunc('month', p.dibuat_pada) = b.awal
               GROUP BY b.awal
               ORDER BY b.awal`),
        query(`SELECT COUNT(*) FILTER (WHERE aktif AND login_terakhir >= NOW() - INTERVAL '7 days')::int AS minggu,
                      COUNT(*) FILTER (WHERE aktif AND login_terakhir < NOW() - INTERVAL '7 days'
                                             AND login_terakhir >= NOW() - INTERVAL '30 days')::int AS bulan,
                      COUNT(*) FILTER (WHERE aktif AND login_terakhir < NOW() - INTERVAL '30 days')::int AS lama,
                      COUNT(*) FILTER (WHERE aktif AND login_terakhir IS NULL)::int AS belum,
                      COUNT(*) FILTER (WHERE NOT aktif)::int AS nonaktif
               FROM pengguna WHERE peran = 'user'`),
        // Akun aktif yang 30 hari lebih tidak masuk (atau tidak pernah masuk sejak mendaftar).
        query(`SELECT id_pengguna, nama, (CURRENT_DATE - COALESCE(login_terakhir, dibuat_pada)::date) AS hari,
                      login_terakhir IS NULL AS belum_pernah
               FROM pengguna
               WHERE peran = 'user' AND aktif AND COALESCE(login_terakhir, dibuat_pada) < NOW() - INTERVAL '30 days'
               ORDER BY COALESCE(login_terakhir, dibuat_pada)
               LIMIT 3`),
        query("SELECT jenis, COUNT(*)::int AS jumlah FROM saran GROUP BY jenis"),
    ]);

    return {
        bulanan: bulanan.rows,
        keaktifan: keaktifan.rows[0],
        lamaTidakMasuk: lamaTidakMasuk.rows,
        jenisSaran: jenisSaran.rows,
    };
}
