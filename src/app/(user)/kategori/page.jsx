import { query } from "@/lib/db";
import { wajibLogin } from "@/lib/auth";
import KategoriManager from "@/components/kategori/KategoriManager";

export default async function KategoriPage() {
    const pengguna = await wajibLogin("user");

    // Satu query untuk semua kartu: jumlah tugas, jumlah yang belum selesai,
    // dan deadline terdekat dari tugas yang belum selesai.
    // id_folder dipakai halaman untuk mengelompokkan kartu per folder (NULL = tanpa folder).
    const hasilKategori = await query(
        `SELECT k.id_kategori, k.id_folder, k.nama, k.deskripsi, k.warna,
                COUNT(t.id_tugas)::int AS total,
                COUNT(t.id_tugas) FILTER (WHERE t.status <> 'Selesai')::int AS belum_selesai,
                COUNT(t.id_tugas) FILTER (WHERE t.status <> 'Selesai' AND t.deadline < CURRENT_DATE)::int AS terlambat,
                TO_CHAR(MIN(t.deadline) FILTER (WHERE t.status <> 'Selesai'), 'YYYY-MM-DD') AS deadline_terdekat,
                (MIN(t.deadline) FILTER (WHERE t.status <> 'Selesai') - CURRENT_DATE) AS sisa_hari
         FROM kategori k
         LEFT JOIN tugas t ON t.id_kategori = k.id_kategori AND t.dihapus_pada IS NULL
         WHERE k.id_pengguna = $1 AND k.dihapus_pada IS NULL
         GROUP BY k.id_kategori
         ORDER BY k.nama`,
        [pengguna.id_pengguna]
    );

    const hasilFolder = await query(
        "SELECT id_folder, nama, disematkan FROM folder WHERE id_pengguna = $1 ORDER BY nama",
        [pengguna.id_pengguna]
    );

    return <KategoriManager daftarKategori={hasilKategori.rows} daftarFolder={hasilFolder.rows} />;
}
