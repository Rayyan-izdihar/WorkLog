import { query } from "@/lib/db";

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
