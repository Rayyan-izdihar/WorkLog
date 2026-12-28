import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { wajibLogin } from "@/lib/auth";
import { parseId } from "@/lib/respons";
import TugasDetail from "@/components/tugas/TugasDetail";

// Detail satu tugas.
export default async function DetailTugasPage({ params }) {
    const pengguna = await wajibLogin("user");

    const id = parseId((await params).id);

    if (!id) {
        notFound();
    }

    // Tugas milik pengguna lain, atau yang sudah di sampah, dianggap tidak ada.
    // Waktu dikirim sebagai teks (zona waktu koneksi sudah WITA, lihat lib/db.js).
    const hasilTugas = await query(
        `SELECT t.id_tugas, t.id_kategori, t.judul, t.deskripsi, t.level, t.status,
                TO_CHAR(t.deadline, 'YYYY-MM-DD') AS deadline,
                (t.deadline - CURRENT_DATE) AS sisa_hari,
                (t.deadline - t.selesai_pada::date) AS selisih_selesai,
                TO_CHAR(t.dibuat_pada, 'YYYY-MM-DD HH24:MI') AS dibuat_pada,
                TO_CHAR(t.diubah_pada, 'YYYY-MM-DD HH24:MI') AS diubah_pada,
                TO_CHAR(t.selesai_pada, 'YYYY-MM-DD HH24:MI') AS selesai_pada,
                k.nama AS nama_kategori, k.warna AS warna_kategori, k.id_folder, f.nama AS nama_folder
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE t.id_tugas = $1 AND t.id_pengguna = $2 AND t.dihapus_pada IS NULL`,
        [id, pengguna.id_pengguna]
    );

    const tugas = hasilTugas.rows[0];

    if (!tugas) {
        notFound();
    }

    // Semua kategori aktif, untuk memindahkan tugas lewat formulir edit.
    // Kategori dalam folder ditulis "Folder / Kategori" supaya mudah dibedakan.
    const hasilDaftarKategori = await query(
        `SELECT k.id_kategori,
                CASE WHEN f.nama IS NULL THEN k.nama ELSE f.nama || ' / ' || k.nama END AS nama
         FROM kategori k
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE k.id_pengguna = $1 AND k.dihapus_pada IS NULL
         ORDER BY 2`,
        [pengguna.id_pengguna]
    );

    return <TugasDetail tugas={tugas} daftarKategori={hasilDaftarKategori.rows} />;
}