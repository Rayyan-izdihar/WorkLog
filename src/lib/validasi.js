import { z } from "zod";

const emailGmail = z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi")
    .regex(/^[^\s@]+@gmail\.com$/, "Email harus berakhiran @gmail.com");

export const skemaRegister = z
    .object({
        nama: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter"),
        email: emailGmail,
        kataSandi: z
            .string()
            .min(8, "Password minimal 8 karakter")
            .max(72, "Password maksimal 72 karakter"),
        konfirmasi: z.string(),
    })
    .refine((data) => data.kataSandi === data.konfirmasi, {
        message: "Konfirmasi password tidak sama",
        path: ["konfirmasi"],
    });

// Login tidak mengecek format gmail, supaya pesan gagalnya tetap umum.
export const skemaLogin = z.object({
    email: z.string().trim().toLowerCase().min(1, "Email wajib diisi"),
    kataSandi: z.string().min(1, "Password wajib diisi"),
});