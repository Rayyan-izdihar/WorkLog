import { query } from "@/lib/db";
import { ambilAdmin, hashKataSandi } from "@/lib/auth";
import { peranYangDikelola } from "@/lib/peran";
import { skemaAkun } from "@/lib/validasi";
import { bacaBodyJson, galat } from "@/lib/respons";

export async function POST(request) {
    const admin = await ambilAdmin();

    if (!admin) {
        return galat("Akses ditolak", 403);
    }

    const hasil = skemaAkun.safeParse(await bacaBodyJson(request));

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { nama, email, kataSandi, peran } = hasil.data;

    if (!peranYangDikelola(admin.peran).includes(peran)) {
        return galat("Hanya super admin yang dapat menambah admin", 403);
    }

    try {
        const hash = await hashKataSandi(kataSandi);

        await query("INSERT INTO pengguna (nama, email, kata_sandi_hash, peran) VALUES ($1, $2, $3, $4)", [
            nama,
            email,
            hash,
            peran,
        ]);

        return Response.json({ pesan: "Akun berhasil dibuat" }, { status: 201 });
    } catch (error) {
        // 23505 = email sudah dipakai (UNIQUE).
        if (error.code === "23505") {
            return galat("Email sudah terdaftar", 409);
        }

        console.error("Gagal menambah akun:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
