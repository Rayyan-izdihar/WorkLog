import { ambilPenggunaAktif } from "@/lib/auth";
import { ambilNotifikasi } from "@/lib/notifikasi";
import { galat } from "@/lib/respons";

// GET /api/notifikasi: daftar notifikasi deadline dan jumlah yang belum dibaca.
export async function GET() {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    try {
        const daftar = await ambilNotifikasi(pengguna.id_pengguna);
        const belumDibaca = daftar.filter((item) => item.belum_dibaca).length;

        return Response.json({ daftar, belumDibaca });
    } catch (error) {
        console.error("Gagal mengambil notifikasi:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
