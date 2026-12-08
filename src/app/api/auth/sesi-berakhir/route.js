import { NextResponse } from "next/server";
import { NAMA_COOKIE } from "@/lib/jwt";

// Dipakai saat token masih sah tetapi akun sudah dinonaktifkan atau dihapus.
// Cookie dibersihkan di sini (halaman biasa tidak boleh mengubah cookie),
// lalu pengguna dikirim ke halaman login.
export async function GET(request) {
    const respons = NextResponse.redirect(new URL("/login?pesan=berakhir", request.url));
    respons.cookies.delete(NAMA_COOKIE);

    return respons;
}