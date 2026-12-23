import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { skemaFolder, isNamaFolderDipakai } from "@/lib/folder";
import { bacaBodyJson, galat } from "@/lib/respons";

// POST /api/folder: tambah folder baru milik pengguna yang login.
export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);

    const hasil = skemaFolder.safeParse({ nama: String(body.nama ?? "") });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { nama } = hasil.data;

    try {
        if (await isNamaFolderDipakai(pengguna.id_pengguna, nama)) {
            return galat("Nama folder sudah dipakai", 409);
        }

        const hasilFolder = await query(
            "INSERT INTO folder (id_pengguna, nama) VALUES ($1, $2) RETURNING id_folder",
            [pengguna.id_pengguna, nama]
        );

        // id_folder dikirim balik supaya halaman bisa langsung membuka folder yang baru dibuat.
        return Response.json(
            { pesan: "Folder berhasil dibuat", id_folder: hasilFolder.rows[0].id_folder },
            { status: 201 }
        );
    } catch (error) {
        console.error("Gagal menambah folder:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
