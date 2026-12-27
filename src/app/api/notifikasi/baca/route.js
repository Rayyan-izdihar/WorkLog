import { ambilPenggunaAktif } from "@/lib/auth";
import { tandaiDibaca } from "@/lib/notifikasi";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// POST /api/notifikasi/baca: tandai dibaca. Body: { id } atau { semua: true }
export async function POST(request) {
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
        await tandaiDibaca(pengguna.id_pengguna, semua ? null : id);

        return Response.json({ pesan: semua ? "Semua notifikasi ditandai dibaca" : "Notifikasi ditandai dibaca" });
    } catch (error) {
        console.error("Gagal menandai notifikasi:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
