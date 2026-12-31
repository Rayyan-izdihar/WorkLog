import { z } from "zod";
import { DAFTAR_JENIS_SARAN } from "@/lib/daftarPilihan";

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
