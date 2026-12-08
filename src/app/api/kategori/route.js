import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { skemaKategori, isNamaKategoriDipakai } from "@/lib/kategori";
import { bacaBodyJson, galat } from "@/lib/respons";

// POST /api/kategori: tambah kategori baru milik pengguna yang login.
export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);

    const hasil = skemaKategori.safeParse({
        nama: String(body.nama ?? ""),
        deskripsi: String(body.deskripsi ?? ""),
        warna: String(body.warna ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { nama, deskripsi, warna } = hasil.data;

    try {
        if (await isNamaKategoriDipakai(pengguna.id_pengguna, nama)) {
            return galat("Nama kategori sudah dipakai", 409);
        }

        // Deskripsi kosong disimpan sebagai NULL.
        await query("INSERT INTO kategori (id_pengguna, nama, deskripsi, warna) VALUES ($1, $2, $3, $4)", [
            pengguna.id_pengguna,
            nama,
            deskripsi || null,
            warna,
        ]);

        return Response.json({ pesan: "Kategori berhasil dibuat" }, { status: 201 });
    } catch (error) {
        console.error("Gagal menambah kategori:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}