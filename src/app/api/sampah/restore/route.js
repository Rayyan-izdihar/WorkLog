import { ambilPenggunaAktif } from "@/lib/auth";
import { pulihkanKategori, pulihkanTugas } from "@/lib/sampah";
import { bacaBodyJson, galat, parseId } from "@/lib/respons";

// POST /api/sampah/restore: pulihkan satu item. Body: { jenis: "kategori" | "tugas", id }
export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const id = parseId(body.id);

    if (!id || (body.jenis !== "kategori" && body.jenis !== "tugas")) {
        return galat("Permintaan tidak valid", 400);
    }

    try {
        const hasil =
            body.jenis === "kategori"
                ? await pulihkanKategori(pengguna.id_pengguna, id)
                : await pulihkanTugas(pengguna.id_pengguna, id);

        if (!hasil.ok) {
            return galat(hasil.pesan, hasil.status);
        }

        return Response.json({ pesan: hasil.pesan, id_kategori: hasil.idKategori });
    } catch (error) {
        console.error("Gagal memulihkan dari sampah:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
