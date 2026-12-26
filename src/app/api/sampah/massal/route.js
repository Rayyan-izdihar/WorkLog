import { ambilPenggunaAktif } from "@/lib/auth";
import { hapusPermanen, pulihkanKategori, pulihkanTugas } from "@/lib/sampah";
import { bacaBodyJson, galat, parseDaftarId } from "@/lib/respons";

// POST /api/sampah/massal: pulihkan banyak item. Body: { kategori: [...], tugas: [...] }
// Kategori diproses lebih dulu, baru tugas. Dua kategori yang nama dan warnanya sama otomatis
// bergabung (yang kedua masuk ke yang pertama), karena diproses satu per satu.
export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const daftarKategori = parseDaftarId(body.kategori);
    const daftarTugas = parseDaftarId(body.tugas);

    if (daftarKategori.length === 0 && daftarTugas.length === 0) {
        return galat("Pilih minimal satu item", 400);
    }

    let kategoriKembali = 0;
    let kategoriDigabung = 0;
    let tugasKembali = 0;
    let gagal = 0;
    const folderBaru = new Set();

    try {
        for (const id of daftarKategori) {
            const hasil = await pulihkanKategori(pengguna.id_pengguna, id);

            if (!hasil.ok) {
                gagal++;
                continue;
            }

            if (hasil.digabung) {
                kategoriDigabung++;
            } else {
                kategoriKembali++;
            }

            tugasKembali += hasil.jumlahTugas;

            if (hasil.namaFolderBaru) {
                folderBaru.add(hasil.namaFolderBaru);
            }
        }

        for (const id of daftarTugas) {
            const hasil = await pulihkanTugas(pengguna.id_pengguna, id);

            if (!hasil.ok) {
                gagal++;
                continue;
            }

            tugasKembali++;

            if (hasil.namaFolderBaru) {
                folderBaru.add(hasil.namaFolderBaru);
            }
        }
    } catch (error) {
        console.error("Gagal memulihkan dari sampah:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }

    if (kategoriKembali + kategoriDigabung + tugasKembali === 0) {
        return galat("Tidak ada item yang bisa dipulihkan", 404);
    }

    const bagian = [];

    if (kategoriKembali > 0) {
        bagian.push(`${kategoriKembali} kategori dipulihkan`);
    }

    if (kategoriDigabung > 0) {
        bagian.push(`${kategoriDigabung} kategori digabung`);
    }

    if (tugasKembali > 0) {
        bagian.push(`${tugasKembali} tugas dipulihkan`);
    }

    let pesan = bagian.join(", ");

    if (folderBaru.size > 0) {
        pesan += `. Folder ${[...folderBaru].map((nama) => `"${nama}"`).join(", ")} dibuat ulang`;
    }

    if (gagal > 0) {
        pesan += `. ${gagal} item tidak ditemukan`;
    }

    return Response.json({ pesan });
}

// DELETE /api/sampah/massal: hapus PERMANEN banyak item. Body: { kategori: [...], tugas: [...] }
// Tugas yang masih ada di dalam kategori yang dihapus ikut terhapus.
export async function DELETE(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const daftarKategori = parseDaftarId(body.kategori);
    const daftarTugas = parseDaftarId(body.tugas);

    if (daftarKategori.length === 0 && daftarTugas.length === 0) {
        return galat("Pilih minimal satu item", 400);
    }

    try {
        const hasil = await hapusPermanen(pengguna.id_pengguna, daftarKategori, daftarTugas);

        if (hasil.jumlahKategori === 0 && hasil.jumlahTugas === 0) {
            return galat("Item tidak ditemukan di sampah", 404);
        }

        const bagian = [];

        if (hasil.jumlahKategori > 0) {
            bagian.push(`${hasil.jumlahKategori} kategori`);
        }

        if (hasil.jumlahTugas > 0) {
            bagian.push(`${hasil.jumlahTugas} tugas`);
        }

        return Response.json({ pesan: `${bagian.join(" dan ")} dihapus permanen` });
    } catch (error) {
        console.error("Gagal menghapus permanen:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
