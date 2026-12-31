import { NextResponse } from "next/server";
import { verifikasiToken, NAMA_COOKIE } from "@/lib/jwt";
import { adalahAdmin, alamatBeranda } from "@/lib/peran";

// Proxy ini hanya memeriksa tanda tangan token dan role.
// Pemeriksaan akun aktif dan kepemilikan data dilakukan di halaman/API
// (proxy tidak mengakses database).

const HALAMAN_TAMU = ["/login", "/register"];
const HALAMAN_ADMIN = ["/admin"];
const HALAMAN_USER = ["/dashboard", "/kategori", "/tugas", "/sampah", "/saran"];

function termasuk(pathname, daftar) {
    return daftar.some((awal) => pathname === awal || pathname.startsWith(awal + "/"));
}

function alihkan(request, tujuan) {
    return NextResponse.redirect(new URL(tujuan, request.url));
}

export async function proxy(request) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get(NAMA_COOKIE)?.value;
    const sesi = await verifikasiToken(token);

    // Halaman untuk tamu: yang sudah login dikirim ke halaman utamanya.
    if (termasuk(pathname, HALAMAN_TAMU)) {
        if (sesi) {
            return alihkan(request, alamatBeranda(sesi.peran));
        }
        return NextResponse.next();
    }

    // Selain itu butuh login.
    if (!sesi) {
        return alihkan(request, "/login");
    }

    // Admin dan user punya halaman masing-masing.
    if (termasuk(pathname, HALAMAN_ADMIN) && !adalahAdmin(sesi.peran)) {
        return alihkan(request, "/dashboard");
    }

    if (termasuk(pathname, HALAMAN_USER) && sesi.peran !== "user") {
        return alihkan(request, "/admin");
    }

    return NextResponse.next();
}

// Proxy hanya berjalan di halaman-halaman ini.
export const config = {
    matcher: [
        "/login",
        "/register",
        "/admin/:path*",
        "/dashboard/:path*",
        "/kategori/:path*",
        "/tugas/:path*",
        "/sampah/:path*",
        "/saran/:path*",
    ],
};
