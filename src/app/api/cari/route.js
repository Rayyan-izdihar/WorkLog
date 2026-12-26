import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { galat } from "@/lib/respons";

const BATAS_PER_JENIS = 5;

// GET /api/cari?q=...: cari folder (nama), kategori (nama), dan tugas (judul) aktif milik pengguna.
// Hanya item yang namanya sendiri cocok yang muncul. Item di sampah tidak ikut.
// Minimal 2 huruf; jika kurang, hasilnya kosong.
export async function GET(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const kataKunci = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);

    if (kataKunci.length < 2) {
        return Response.json({ folder: [], kategori: [], tugas: [] });
    }

    // Tanda % _ \ dalam kata kunci dianggap huruf biasa, bukan pola pencarian.
    const aman = kataKunci.replace(/[\\%_]/g, "\\$&");
    const pola = `%${aman}%`;
    const awalan = `${aman}%`;

    try {
        // Yang diawali kata kunci tampil lebih dulu, lalu urut nama.
        const [hasilFolder, hasilKategori, hasilTugas] = await Promise.all([
            query(
                `SELECT id_folder, nama FROM folder
                 WHERE id_pengguna = $1 AND nama ILIKE $2
                 ORDER BY (nama ILIKE $3) DESC, nama
                 LIMIT ${BATAS_PER_JENIS}`,
                [pengguna.id_pengguna, pola, awalan]
            ),
            query(
                `SELECT k.id_kategori, k.nama, k.warna, f.nama AS nama_folder
                 FROM kategori k
                 LEFT JOIN folder f ON f.id_folder = k.id_folder
                 WHERE k.id_pengguna = $1 AND k.dihapus_pada IS NULL AND k.nama ILIKE $2
                 ORDER BY (k.nama ILIKE $3) DESC, k.nama
                 LIMIT ${BATAS_PER_JENIS}`,
                [pengguna.id_pengguna, pola, awalan]
            ),
            query(
                `SELECT t.id_tugas, t.judul, t.status, k.nama AS nama_kategori, k.warna, f.nama AS nama_folder
                 FROM tugas t
                 JOIN kategori k ON k.id_kategori = t.id_kategori
                 LEFT JOIN folder f ON f.id_folder = k.id_folder
                 WHERE t.id_pengguna = $1 AND t.dihapus_pada IS NULL AND k.dihapus_pada IS NULL AND t.judul ILIKE $2
                 ORDER BY (t.judul ILIKE $3) DESC, t.judul
                 LIMIT ${BATAS_PER_JENIS}`,
                [pengguna.id_pengguna, pola, awalan]
            ),
        ]);

        return Response.json({ folder: hasilFolder.rows, kategori: hasilKategori.rows, tugas: hasilTugas.rows });
    } catch (error) {
        console.error("Gagal mencari:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
