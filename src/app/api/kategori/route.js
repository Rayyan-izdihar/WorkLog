import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { skemaKategori, isKategoriKembar } from "@/lib/kategori";
import { isFolderMilik } from "@/lib/folder";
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
        id_folder: String(body.id_folder ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { nama, deskripsi, warna, id_folder } = hasil.data;

    try {
        if (await isKategoriKembar(pengguna.id_pengguna, nama, warna)) {
            return galat("Kategori dengan nama dan warna yang sama sudah ada", 409);
        }

        // Folder tujuan (jika dipilih) harus milik pengguna sendiri.
        if (id_folder && !(await isFolderMilik(pengguna.id_pengguna, id_folder))) {
            return galat("Folder tidak ditemukan", 404);
        }

        // Deskripsi kosong disimpan sebagai NULL. id_folder null = tanpa folder.
        await query("INSERT INTO kategori (id_pengguna, id_folder, nama, deskripsi, warna) VALUES ($1, $2, $3, $4, $5)", [
            pengguna.id_pengguna,
            id_folder,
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