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
