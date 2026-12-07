import { query } from "@/lib/db";
import { cocokKataSandi, simpanSesi, alamatBeranda } from "@/lib/auth";
import { skemaLogin } from "@/lib/validation";
import { sisaMenitDitahan, catatGagal, resetGagal } from "@/lib/batas-login";
import { bacaBodyJson, galat } from "@/lib/respons";

export async function POST(request) {
    const body = await bacaBodyJson(request);

    const hasil = skemaLogin.safeParse({
        email: String(body.email ?? ""),
        kataSandi: String(body.kataSandi ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { email, kataSandi } = hasil.data;

    // 1. Cek apakah email ini sedang ditahan karena terlalu sering gagal.
    const sisaMenit = sisaMenitDitahan(email);

    if (sisaMenit > 0) {
        return galat(`Terlalu banyak percobaan gagal. Coba lagi dalam ${sisaMenit} menit.`, 429);
    }

    try {
        // 2. Cari pengguna lalu cocokkan password.
        const cari = await query(
            "SELECT id_pengguna, nama, peran, aktif, kata_sandi_hash FROM pengguna WHERE email = $1",
            [email]
        );

        const pengguna = cari.rows[0];
        const passwordBenar = await cocokKataSandi(kataSandi, pengguna?.kata_sandi_hash);

        // 3. Pesan gagal dibuat umum: tidak membocorkan mana yang salah.
        if (!pengguna || !passwordBenar) {
            catatGagal(email);
            return galat("Email atau password salah", 401);
        }

        // 4. Akun nonaktif baru diberi tahu setelah password terbukti benar.
        if (!pengguna.aktif) {
            return galat("Akun dinonaktifkan", 403);
        }

        // 5. Berhasil: reset hitungan gagal, catat waktu login, simpan sesi.
        resetGagal(email);

        await query("UPDATE pengguna SET login_terakhir = NOW() WHERE id_pengguna = $1", [
            pengguna.id_pengguna,
        ]);

        await simpanSesi(pengguna);

        return Response.json({ arah: alamatBeranda(pengguna.peran) });
    } catch (error) {
        console.error("Gagal login:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}