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
                TO_CHAR(t.dibuat_pada, 'YYYY-MM-DD HH24:MI') AS dibuat_pada,
                TO_CHAR(t.diubah_pada, 'YYYY-MM-DD HH24:MI') AS diubah_pada,
                TO_CHAR(t.selesai_pada, 'YYYY-MM-DD HH24:MI') AS selesai_pada,
                k.nama AS nama_kategori, k.warna AS warna_kategori
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         WHERE t.id_tugas = $1 AND t.id_pengguna = $2 AND t.dihapus_pada IS NULL`,
        [id, pengguna.id_pengguna]
    );

    const tugas = hasilTugas.rows[0];

    if (!tugas) {
        notFound();
    }

    // Semua kategori aktif, untuk memindahkan tugas lewat formulir edit.
    const hasilDaftarKategori = await query(
        `SELECT id_kategori, nama
         FROM kategori
         WHERE id_pengguna = $1 AND dihapus_pada IS NULL
         ORDER BY nama`,
        [pengguna.id_pengguna]
    );

    return <TugasDetail tugas={tugas} daftarKategori={hasilDaftarKategori.rows} />;
}