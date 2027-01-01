import { ambilPenggunaAktif } from "@/lib/auth";
import { ambilNotifikasi, hapusNotifikasi } from "@/lib/notifikasi";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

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

// DELETE /api/notifikasi: hapus notifikasi. Body: { id } atau { semua: true }
export async function DELETE(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const semua = body.semua === true;
    const id = parseId(body.id);

    if (!semua && !id) {
        return galat("Notifikasi tidak valid", 400);
    }

    try {
        await hapusNotifikasi(pengguna.id_pengguna, semua ? null : id);

        return Response.json({ pesan: semua ? "Semua notifikasi dihapus" : "Notifikasi dihapus" });
    } catch (error) {
        console.error("Gagal menghapus notifikasi:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
