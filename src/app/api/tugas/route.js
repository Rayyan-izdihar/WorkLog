import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { hariIni } from "@/lib/date";
import { isKategoriMilik } from "@/lib/kategori";
import { skemaTugas } from "@/lib/tugas";
import { bacaBodyJson, galat } from "@/lib/respons";

// POST /api/tugas: tambah tugas baru. Status awalnya "Belum" (bawaan database).
export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);

    const hasil = skemaTugas.safeParse({
        judul: String(body.judul ?? ""),
        deskripsi: String(body.deskripsi ?? ""),
        id_kategori: String(body.id_kategori ?? ""),
        prioritas: String(body.prioritas ?? ""),
        level: String(body.level ?? ""),
        deadline: String(body.deadline ?? ""),
    });

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { judul, deskripsi, id_kategori, prioritas, level, deadline } = hasil.data;

    if (deadline < hariIni()) {
        return galat("Deadline tidak boleh sebelum hari ini", 400);
    }

    try {
        // Tugas hanya boleh dimasukkan ke kategori aktif milik pengguna sendiri.
        if (!(await isKategoriMilik(pengguna.id_pengguna, id_kategori))) {
            return galat("Kategori tidak ditemukan", 404);
        }

        // Deskripsi dan level yang kosong disimpan sebagai NULL.
        await query(
            `INSERT INTO tugas (id_pengguna, id_kategori, judul, deskripsi, prioritas, level, deadline)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [pengguna.id_pengguna, id_kategori, judul, deskripsi || null, prioritas, level || null, deadline]
        );

        return Response.json({ pesan: "Tugas berhasil ditambahkan" }, { status: 201 });
    } catch (error) {
        console.error("Gagal menambah tugas:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}