import { jalankanTransaksi } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { galat } from "@/lib/respons";

// DELETE /api/sampah: kosongkan sampah, yaitu hapus PERMANEN semua kategori dan tugas
// milik pengguna yang sedang berstatus terhapus. Tidak bisa dibatalkan.
export async function DELETE() {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    try {
        // Tugas dihapus lebih dulu, baru kategorinya. Keduanya harus berhasil bersamaan.
        const hasil = await jalankanTransaksi(async (client) => {
            const hasilTugas = await client.query(
                "DELETE FROM tugas WHERE id_pengguna = $1 AND dihapus_pada IS NOT NULL",
                [pengguna.id_pengguna]
            );

            const hasilKategori = await client.query(
                "DELETE FROM kategori WHERE id_pengguna = $1 AND dihapus_pada IS NOT NULL",
                [pengguna.id_pengguna]
            );

            return { jumlahTugas: hasilTugas.rowCount, jumlahKategori: hasilKategori.rowCount };
        });

        if (hasil.jumlahTugas === 0 && hasil.jumlahKategori === 0) {
            return Response.json({ pesan: "Sampah sudah kosong" });
        }

        return Response.json({ pesan: "Sampah berhasil dikosongkan" });
    } catch (error) {
        console.error("Gagal mengosongkan sampah:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
