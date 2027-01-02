import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { adalahAdmin, alamatBeranda } from "@/lib/peran";
import { buatToken, verifikasiToken, NAMA_COOKIE, MASA_COOKIE_DETIK } from "@/lib/jwt";

// Hash palsu dipakai saat email tidak ditemukan, supaya waktu respons login
// tetap sama dan orang luar tidak bisa menebak email mana yang terdaftar.
const HASH_PALSU = bcrypt.hashSync("tidak-dipakai", 10);

// ---------- Password ----------
export async function hashKataSandi(kataSandi) {
    return bcrypt.hash(kataSandi, 10);
}

export async function cocokKataSandi(kataSandi, hash) {
    if (!hash) {
        await bcrypt.compare(kataSandi, HASH_PALSU);
        return false;
    }

    return bcrypt.compare(kataSandi, hash);
}


// ---------- Cookie sesi ----------
export async function simpanSesi(pengguna) {
    const token = await buatToken(pengguna);
    const jar = await cookies();

    jar.set(NAMA_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: MASA_COOKIE_DETIK,
    });
}

export async function hapusSesi() {
    const jar = await cookies();
    jar.delete(NAMA_COOKIE);
}


// ---------- Membaca sesi ----------
// Hanya memeriksa token (tanpa database).
export async function ambilSesi() {
    const jar = await cookies();
    const token = jar.get(NAMA_COOKIE)?.value;

    return verifikasiToken(token);
}

// Memeriksa token DAN memastikan akun masih aktif di database.
// Dipakai oleh halaman dan API. Hasilnya data pengguna, atau null.
export async function ambilPenggunaAktif() {
    const sesi = await ambilSesi();

    if (!sesi) {
        return null;
    }

    const hasil = await query(
        "SELECT id_pengguna, nama, email, peran FROM pengguna WHERE id_pengguna = $1 AND aktif = TRUE",
        [sesi.id]
    );

    return hasil.rows[0] ?? null;
}


// ---------- Penjaga halaman ----------
export { alamatBeranda };

// Dipakai di awal halaman yang butuh login.
// Contoh: const pengguna = await wajibLogin("user");
export async function wajibLogin(peranDiizinkan) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna) {
        redirect("/api/auth/sesi-berakhir");
    }

    // "admin" mencakup super admin.
    const diizinkan = peranDiizinkan === "admin" ? adalahAdmin(pengguna.peran) : pengguna.peran === peranDiizinkan;

    if (!diizinkan) {
        redirect(alamatBeranda(pengguna.peran));
    }

    return pengguna;
}

// Dipakai di API admin: data admin yang login, atau null.
export async function ambilAdmin() {
    const pengguna = await ambilPenggunaAktif();

    return pengguna && adalahAdmin(pengguna.peran) ? pengguna : null;
}

// Dipakai di API pengguna biasa: data user yang login, atau null.
export async function ambilUser() {
    const pengguna = await ambilPenggunaAktif();

    return pengguna?.peran === "user" ? pengguna : null;
}
