import { query } from "@/lib/db";
import { wajibLogin } from "@/lib/auth";
import SampahManager from "@/components/sampah/SampahManager";

export default async function SampahPage() {
    const pengguna = await wajibLogin("user");

    // Kategori di sampah, beserta jumlah tugas yang ikut terhapus bersamanya.
    // bisa_digabung: ada kategori aktif dengan nama dan warna yang sama, jadi tombolnya "Gabungkan".
    // folder_asal: nama folder saat ini jika foldernya masih ada, jika tidak nama folder yang tercatat saat dihapus.
    // Waktu dikirim sebagai teks (sudah dalam WITA), tanggal tidak bergeser di browser.
    const hasilKategori = await query(
        `SELECT k.id_kategori, k.nama, k.warna,
                COALESCE(f.nama, k.nama_folder_asal) AS folder_asal,
                TO_CHAR(k.dihapus_pada, 'YYYY-MM-DD HH24:MI') AS dihapus_pada,
                COUNT(t.id_tugas)::int AS jumlah_tugas,
                EXISTS (SELECT 1 FROM kategori a
                        WHERE a.id_pengguna = k.id_pengguna AND a.dihapus_pada IS NULL
                          AND LOWER(a.nama) = LOWER(k.nama) AND UPPER(a.warna) = UPPER(k.warna)) AS bisa_digabung
         FROM kategori k
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         LEFT JOIN tugas t ON t.id_kategori = k.id_kategori
                          AND t.dihapus_pada IS NOT NULL
                          AND t.dihapus_bersama_kategori = TRUE
         WHERE k.id_pengguna = $1 AND k.dihapus_pada IS NOT NULL
         GROUP BY k.id_kategori, f.nama
         ORDER BY k.dihapus_pada DESC`,
        [pengguna.id_pengguna]
    );

    // Tugas yang dihapus sendiri. Tugas yang ikut terhapus bersama kategori tidak ditampilkan di sini,
    // melainkan di halaman detail kategorinya. nama_folder + nama_kategori membentuk letak asal tugas.
    const hasilTugas = await query(
        `SELECT t.id_tugas, t.id_kategori, t.judul, t.status,
                TO_CHAR(t.deadline, 'YYYY-MM-DD') AS deadline,
                TO_CHAR(t.dihapus_pada, 'YYYY-MM-DD HH24:MI') AS dihapus_pada,
                k.nama AS nama_kategori, k.warna,
                COALESCE(f.nama, k.nama_folder_asal) AS nama_folder,
                (k.dihapus_pada IS NOT NULL) AS kategori_terhapus
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE t.id_pengguna = $1 AND t.dihapus_pada IS NOT NULL AND t.dihapus_bersama_kategori = FALSE
         ORDER BY t.dihapus_pada DESC, t.id_tugas DESC`,
        [pengguna.id_pengguna]
    );

    return <SampahManager daftarKategori={hasilKategori.rows} daftarTugas={hasilTugas.rows} />;
}
