import { SignJWT, jwtVerify } from "jose";

// File ini hanya berisi urusan token (tanpa database),
// sehingga aman dipakai oleh proxy.js maupun lib/auth.js.

export const NAMA_COOKIE = "sesi";
export const MASA_COOKIE_DETIK = 7 * 24 * 60 * 60; // 7 hari

function ambilKunci() {
    const rahasia = process.env.JWT_SECRET;

    if (!rahasia) {
        throw new Error("JWT_SECRET belum diisi di file .env");
    }

    return new TextEncoder().encode(rahasia);
}

// Membuat token yang ditandatangani, berlaku 7 hari.
export async function buatToken(pengguna) {
    return new SignJWT({ peran: pengguna.peran, nama: pengguna.nama })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(pengguna.id_pengguna))
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(ambilKunci());
}

// Memeriksa tanda tangan dan masa berlaku token.
// Hasilnya { id, peran, nama } jika sah, atau null jika tidak sah.
export async function verifikasiToken(token) {
    if (!token) {return null;}

    const kunci = ambilKunci();
    try {
        const { payload } = await jwtVerify(token, kunci, { algorithms: ["HS256"] });

        return {
            id: Number(payload.sub),
            peran: payload.peran,
            nama: payload.nama,
        };
    } catch {
        return null;
    }
}