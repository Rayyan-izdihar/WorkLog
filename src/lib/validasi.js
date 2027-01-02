import { z } from "zod";
import { DAFTAR_JENIS_SARAN, DAFTAR_LEVEL, DAFTAR_PRIORITAS, DAFTAR_WARNA } from "@/lib/daftarPilihan";

export const skemaRegister = z
    .object({
        nama: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter"),
        email: z
            .string()
            .trim()
            .toLowerCase()
            .min(1, "Email wajib diisi")
            .regex(/^[^\s@]+@gmail\.com$/, "Email harus berakhiran @gmail.com"),
        kataSandi: z
            .string()
            .min(8, "Password minimal 8 karakter")
            .max(72, "Password maksimal 72 karakter"),
    })

// Login tidak mengecek format gmail, supaya pesan gagalnya tetap umum.
export const skemaLogin = z.object({
    email: z.string().trim().toLowerCase().min(1, "Email wajib diisi"),
    kataSandi: z.string().min(1, "Password wajib diisi"),
});

export const skemaAkun = skemaRegister.extend({
    peran: z.enum(["admin", "user"], { message: "Peran tidak sah" }),
});

export const skemaSaran = z.object({
    jenis: z.enum(DAFTAR_JENIS_SARAN, { message: "Jenis saran tidak sah" }),
    judul: z.string().trim().min(1, "Judul wajib diisi").max(100, "Judul maksimal 100 karakter"),
    isi: z.string().trim().min(10, "Isi minimal 10 karakter").max(1000, "Isi maksimal 1000 karakter"),
});


// Aturan isian folder. Dipakai oleh API tambah dan ubah nama.
export const skemaFolder = z.object({
    nama: z.string().trim().min(1, "Nama folder wajib diisi").max(50, "Nama folder maksimal 50 karakter"),
});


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
    prioritas: z.enum(DAFTAR_PRIORITAS, { error: "Prioritas tidak valid" }),
    level: z.string().refine((nilai) => nilai === "" || DAFTAR_LEVEL.includes(nilai), "Level tidak valid"),
    deadline: z
        .string()
        .min(1, "Deadline wajib diisi")
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal deadline tidak valid")
        .refine(isTanggalValid, "Tanggal deadline tidak valid"),
});
