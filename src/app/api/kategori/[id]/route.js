import { query, jalankanTransaksi } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { skemaKategori, isNamaKategoriDipakai } from "@/lib/kategori";
import { bacaBodyJson, galat } from "@/lib/respons";

// Mengubah teks id dari alamat menjadi angka. Jika bukan angka yang sah, hasilnya null.
function parseId(value) {
    const id = Number(value);

    return Number.isInteger(id) && id > 0 ? id : null;
}

// PATCH /api/kategori/[id]: ubah nama, deskripsi, dan warna kategori.
export async function PATCH(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Kategori tidak ditemukan", 404);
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
        const ditemukan = await query(
            "SELECT 1 FROM kategori WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL",
            [id, pengguna.id_pengguna]
        );

        if (ditemukan.rowCount === 0) {
            return galat("Kategori tidak ditemukan", 404);
        }

        if (await isNamaKategoriDipakai(pengguna.id_pengguna, nama, id)) {
            return galat("Nama kategori sudah dipakai", 409);
        }

        await query(
            `UPDATE kategori
             SET nama = $1, deskripsi = $2, warna = $3, diubah_pada = NOW()
             WHERE id_kategori = $4 AND id_pengguna = $5`,
            [nama, deskripsi || null, warna, id, pengguna.id_pengguna]
        );

        return Response.json({ pesan: "Kategori berhasil diperbarui" });
    } catch (error) {
        console.error("Gagal mengubah kategori:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}


// DELETE /api/kategori/[id]: pindahkan kategori ke sampah (soft delete).
export async function DELETE(request, { params }) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const id = parseId((await params).id);

    if (!id) {
        return galat("Kategori tidak ditemukan", 404);
    }

    try {
        // Dua perubahan ini harus berhasil bersamaan, jadi dibungkus transaksi.
        const hasil = await jalankanTransaksi(async (client) => {
            const hasilKategori = await client.query(
                `UPDATE kategori SET dihapus_pada = NOW()
                 WHERE id_kategori = $1 AND id_pengguna = $2 AND dihapus_pada IS NULL`,
                [id, pengguna.id_pengguna]
            );

            if (hasilKategori.rowCount === 0) {
                return null;
            }

            const hasilTugas = await client.query(
                `UPDATE tugas SET dihapus_pada = NOW(), dihapus_bersama_kategori = TRUE
                 WHERE id_kategori = $1 AND dihapus_pada IS NULL`,
                [id]
            );

            return { jumlahTugas: hasilTugas.rowCount };
        });

        if (!hasil) {
            return galat("Kategori tidak ditemukan", 404);
        }

        const pesan =
            hasil.jumlahTugas > 0
                ? `Kategori dipindahkan ke sampah bersama ${hasil.jumlahTugas} tugas`
                : "Kategori dipindahkan ke sampah";

        return Response.json({ pesan });
    } catch (error) {
        console.error("Gagal menghapus kategori:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}