import { z } from "zod";
import { query, jalankanTransaksi } from "@/lib/db";
import { DAFTAR_WARNA } from "@/lib/daftarPilihan";

// Aturan isian kategori. Dipakai oleh API tambah dan edit.
export const skemaKategori = z.object({
    nama: z.string().trim().min(1, "Nama kategori wajib diisi").max(100, "Nama kategori maksimal 100 karakter"),
    deskripsi: z.string().trim().max(255, "Deskripsi maksimal 255 karakter"),
    warna: z.string()
        .transform((v) => v.toUpperCase())
        .refine((v) => DAFTAR_WARNA.some((w) => w.kode === v), "Warna tidak valid"),
    // "" berarti tanpa folder. Diubah menjadi angka, atau null jika kosong.
    id_folder: z
        .string()
        .regex(/^([1-9]\d*)?$/, "Folder tidak valid")
        .transform((nilai) => (nilai === "" ? null : Number(nilai))),
});

// Mencari kategori AKTIF milik pengguna dengan nama DAN warna yang sama (huruf besar/kecil diabaikan).
// Hasilnya id kategori itu, atau null. Nama sama tapi warna beda dianggap kategori lain.
// excludeId dipakai saat edit supaya kategori itu sendiri tidak dianggap kembar.
export async function cariKategoriAktifSama(idPengguna, nama, warna, excludeId = null) {
    const hasil = await query(
        `SELECT id_kategori FROM kategori
         WHERE id_pengguna = $1
           AND dihapus_pada IS NULL
           AND LOWER(nama) = LOWER($2)
           AND UPPER(warna) = UPPER($3)
           AND ($4::int IS NULL OR id_kategori <> $4)
         LIMIT 1`,
        [idPengguna, nama, warna, excludeId]
    );

    return hasil.rows[0]?.id_kategori ?? null;
}

// Memeriksa apakah sudah ada kategori AKTIF dengan nama dan warna yang sama.
export async function isKategoriKembar(idPengguna, nama, warna, excludeId = null) {
    return (await cariKategoriAktifSama(idPengguna, nama, warna, excludeId)) !== null;
}

// Memeriksa apakah kategori AKTIF ini milik pengguna tersebut.
export async function isKategoriMilik(idPengguna, idKategori) {
    const hasil = await query(
        "SELECT 1 FROM kategori WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL",
        [idKategori, idPengguna]
    );

    return hasil.rowCount > 0;
}

// Memindahkan kategori aktif ke sampah, beserta semua tugas aktif di dalamnya.
// Nama folder dicatat (nama_folder_asal) supaya letak asalnya tetap diketahui.
// Id yang bukan milik pengguna atau sudah di sampah dilewati. Hasil: { jumlahKategori, jumlahTugas }.
export async function hapusKategoriKeSampah(idPengguna, daftarId) {
    return jalankanTransaksi(async (client) => {
        const hasilKategori = await client.query(
            `UPDATE kategori
             SET dihapus_pada = NOW(),
                 nama_folder_asal = (SELECT f.nama FROM folder f WHERE f.id_folder = kategori.id_folder)
             WHERE id_kategori = ANY($1::int[]) AND id_pengguna = $2 AND dihapus_pada IS NULL
             RETURNING id_kategori`,
            [daftarId, idPengguna]
        );

        const idDihapus = hasilKategori.rows.map((baris) => baris.id_kategori);

        const hasilTugas = await client.query(
            `UPDATE tugas SET dihapus_pada = NOW(), dihapus_bersama_kategori = TRUE
             WHERE id_kategori = ANY($1::int[]) AND dihapus_pada IS NULL`,
            [idDihapus]
        );

        return { jumlahKategori: idDihapus.length, jumlahTugas: hasilTugas.rowCount };
    });
}
