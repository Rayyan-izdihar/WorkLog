import { query } from "@/lib/db";
import { DAFTAR_JENIS_SARAN } from "@/lib/daftarPilihan";

export const SARAN_PER_HALAMAN = 10;
export const BATAS_SARAN_HARIAN = 5;

const KOLOM = `s.id_saran, s.jenis, s.judul, s.isi, s.menarik,
               to_char(s.dibuat_pada, 'YYYY-MM-DD') AS tanggal`;

export async function ambilRiwayatSaran(idPengguna) {
    const hasil = await query(
        `SELECT ${KOLOM} FROM saran s WHERE s.id_pengguna = $1 ORDER BY s.dibuat_pada DESC`,
        [idPengguna]
    );

    return hasil.rows;
}

export async function ambilDaftarSaran({ jenis = "", hanyaMenarik = false, halaman = 1, batas = SARAN_PER_HALAMAN } = {}) {
    // Jenis di luar daftar dianggap "semua".
    const jenisSah = DAFTAR_JENIS_SARAN.includes(jenis) ? jenis : "";
    const syarat = "WHERE ($1 = '' OR s.jenis = $1) AND (NOT $2::boolean OR s.menarik)";
    const filter = [jenisSah, hanyaMenarik];
    const hitung = await query(`SELECT COUNT(*)::int AS total FROM saran s ${syarat}`, filter);
    const totalHalaman = Math.max(1, Math.ceil(hitung.rows[0].total / batas));
    const halamanAktif = Math.min(Math.max(1, halaman), totalHalaman);

    const hasil = await query(
        `SELECT ${KOLOM}, COALESCE(p.nama, 'Akun terhapus') AS pengirim
         FROM saran s
         LEFT JOIN pengguna p ON p.id_pengguna = s.id_pengguna
         ${syarat}
         ORDER BY s.dibuat_pada DESC
         LIMIT $3 OFFSET $4`,
        [...filter, batas, (halamanAktif - 1) * batas]
    );

    return { daftar: hasil.rows, halaman: halamanAktif, totalHalaman, jenis: jenisSah };
}
