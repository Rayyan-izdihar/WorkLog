import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { wajibLogin } from "@/lib/auth";
import { parseId } from "@/lib/respons";
import TugasManager from "@/components/tugas/TugasManager";

// Daftar tugas dalam satu kategori.
export default async function DaftarTugasPage({ params }) {
    const pengguna = await wajibLogin("user");

    const id = parseId((await params).id);

    if (!id) {
        notFound();
    }

    // Kategori milik pengguna lain, atau yang sudah di sampah, dianggap tidak ada.
    const hasilKategori = await query(
        `SELECT id_kategori, nama, deskripsi, warna
         FROM kategori
         WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL`,
        [id, pengguna.id_pengguna]
    );

    const kategori = hasilKategori.rows[0];

    if (!kategori) {
        notFound();
    }

    // Tugas aktif di kategori ini. Tanggal dikirim sebagai teks, sisa hari dihitung di database.
    const hasilTugas = await query(
        `SELECT id_tugas, id_kategori, judul, deskripsi, level, status,
                TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline,
                (deadline - CURRENT_DATE) AS sisa_hari
         FROM tugas
         WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL
         ORDER BY deadline, id_tugas`,
        [id, pengguna.id_pengguna]
    );

    // Semua kategori aktif, untuk pilihan kategori di formulir tugas.
    const hasilDaftarKategori = await query(
        `SELECT id_kategori, nama
         FROM kategori
         WHERE id_pengguna = $1 AND dihapus_pada IS NULL
         ORDER BY nama`,
        [pengguna.id_pengguna]
    );

    return (
        <TugasManager
            kategori={kategori}
            daftarTugas={hasilTugas.rows}
            daftarKategori={hasilDaftarKategori.rows}
        />
    );
}