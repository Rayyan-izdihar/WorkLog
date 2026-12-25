import { z } from "zod";
import { query } from "@/lib/db";

// Aturan isian kategori. Dipakai oleh API tambah dan edit.
export const skemaKategori = z.object({
    nama: z.string().trim().min(1, "Nama kategori wajib diisi").max(100, "Nama kategori maksimal 100 karakter"),
    deskripsi: z.string().trim().max(255, "Deskripsi maksimal 255 karakter"),
    warna: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Warna tidak valid"),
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