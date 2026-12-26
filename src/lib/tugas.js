import { z } from "zod";
import { query } from "@/lib/db";

export const DAFTAR_STATUS = ["Belum", "Proses", "Selesai"];

// "" berarti tanpa level (kolom level di database boleh kosong).
const DAFTAR_LEVEL = ["", "Mudah", "Sedang", "Sulit"];

// Memeriksa teks "2026-12-25" benar-benar tanggal yang ada (bukan "2026-02-31").
function isTanggalValid(teks) {
    const tanggal = new Date(`${teks}T00:00:00Z`);

    return !Number.isNaN(tanggal.getTime()) && tanggal.toISOString().slice(0, 10) === teks;
}

// Aturan isian tugas. Dipakai oleh API tambah dan edit.
// id_kategori datang sebagai teks dari formulir, lalu diubah menjadi angka.
export const skemaTugas = z.object({
    judul: z.string().trim().min(1, "Judul tugas wajib diisi").max(150, "Judul tugas maksimal 150 karakter"),
    deskripsi: z.string().trim().max(2000, "Deskripsi maksimal 2000 karakter"),
    id_kategori: z.string().regex(/^[1-9]\d*$/, "Kategori wajib dipilih").transform(Number),
    level: z.string().refine((nilai) => DAFTAR_LEVEL.includes(nilai), "Level tidak valid"),
    deadline: z
        .string()
        .min(1, "Deadline wajib diisi")
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal deadline tidak valid")
        .refine(isTanggalValid, "Tanggal deadline tidak valid"),
});

// Memeriksa apakah tugas AKTIF ini milik pengguna tersebut.
export async function isTugasMilik(idPengguna, idTugas) {
    const hasil = await query(
        "SELECT 1 FROM tugas WHERE id_tugas = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL",
        [idTugas, idPengguna]
    );

    return hasil.rowCount > 0;
}

// Memindahkan tugas aktif ke sampah. dihapus_bersama_kategori tetap FALSE, karena tugas ini
// dihapus sendiri, bukan karena kategorinya. Hasil: jumlah tugas yang dipindahkan.
export async function hapusTugasKeSampah(idPengguna, daftarId) {
    const hasil = await query(
        `UPDATE tugas SET dihapus_pada = NOW(), dihapus_bersama_kategori = FALSE
         WHERE id_tugas = ANY($1::int[]) AND id_pengguna = $2 AND dihapus_pada IS NULL`,
        [daftarId, idPengguna]
    );

    return hasil.rowCount;
}
