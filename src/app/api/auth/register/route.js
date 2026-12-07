import { query } from "@/lib/db";
import { hashKataSandi } from "@/lib/auth";
import { skemaRegister } from "@/lib/validation";
import { bacaBodyJson, galat } from "@/lib/respons";

export async function POST(request) {
    const body = await bacaBodyJson(request);

    const hasil = skemaRegister.safeParse({
        nama: String(body.nama ?? ""),
        email: String(body.email ?? ""),
        kataSandi: String(body.kataSandi ?? ""),
        konfirmasi: String(body.konfirmasi ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { nama, email, kataSandi } = hasil.data;

    try {
        const sudahAda = await query("SELECT 1 FROM pengguna WHERE email = $1", [email]);

        if (sudahAda.rowCount > 0) {
            return galat("Email sudah terdaftar", 409);
        }

        const hash = await hashKataSandi(kataSandi);

        // Kolom peran tidak diisi, jadi otomatis bernilai 'user' (default di database).
        await query(
            "INSERT INTO pengguna (nama, email, kata_sandi_hash) VALUES ($1, $2, $3)",
            [nama, email, hash]
        );

        return Response.json({ pesan: "Akun berhasil dibuat" }, { status: 201 });
    } catch (error) {
        // 23505 = kode PostgreSQL untuk pelanggaran UNIQUE (dua orang daftar bersamaan).
        if (error.code === "23505") {
            return galat("Email sudah terdaftar", 409);
        }

        console.error("Gagal register:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}