import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { wajibLogin } from "@/lib/auth";
import { parseId } from "@/lib/respons";
import TugasManager from "@/components/tugas/TugasManager";

// Daftar tugas dalam satu kategori.
export default async function DaftarTugasPage({ params }) {
    const pengguna = await wajibLogin("user");

    const id = parseId((await params).id);

    if (!id) {
        redirect("/kategori");
    }

    // Kategori milik pengguna lain, atau yang sudah di sampah, dianggap tidak ada.
    const hasilKategori = await query(
        `SELECT k.id_kategori, k.nama, k.deskripsi, k.warna, k.id_folder, f.nama AS nama_folder
         FROM kategori k
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE k.id_kategori = $1 AND k.id_pengguna = $2 AND k.dihapus_pada IS NULL`,
        [id, pengguna.id_pengguna]
    );

    const kategori = hasilKategori.rows[0];

    if (!kategori) {
        redirect("/kategori");
    }

    // Tugas aktif di kategori ini. Tanggal dikirim sebagai teks, sisa hari dihitung di database.
    const hasilTugas = await query(
        `SELECT id_tugas, id_kategori, judul, deskripsi, prioritas, level, status,
                TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline,
                (deadline - CURRENT_DATE) AS sisa_hari
         FROM tugas
         WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL
         ORDER BY deadline, id_tugas`,
        [id, pengguna.id_pengguna]
    );

    // Semua kategori aktif, untuk pilihan kategori di formulir tugas.
    // Kategori dalam folder ditulis "Folder / Kategori" supaya mudah dibedakan.
    const hasilDaftarKategori = await query(
        `SELECT k.id_kategori,
                CASE WHEN f.nama IS NULL THEN k.nama ELSE f.nama || ' / ' || k.nama END AS nama,
                k.id_folder, k.nama AS nama_polos
         FROM kategori k
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE k.id_pengguna = $1 AND k.dihapus_pada IS NULL
         ORDER BY 2`,
        [pengguna.id_pengguna]
    );

    const hasilFolder = await query("SELECT id_folder, nama FROM folder WHERE id_pengguna = $1 ORDER BY nama", [
        pengguna.id_pengguna,
    ]);

    return (
        <TugasManager
            kategori={kategori}
            daftarTugas={hasilTugas.rows}
            daftarKategori={hasilDaftarKategori.rows}
            daftarFolder={hasilFolder.rows}
        />
    );
}