import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { bacaBodyJson, galat, parseDaftarId } from "@/lib/respons";

// POST /api/kategori/pdf: data untuk PDF dari kategori terpilih. Body: { ids: [...] }
// Hasil dikelompokkan per folder: { pengguna, hariIni, bagian: [{ folder, kategori: [{ nama, tugas }] }] }.
// Hanya tugas yang belum selesai (Belum dan Proses) yang disertakan. PDF-nya dibuat di browser (lib/pdf.js).
export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Belum login", 401);
    }

    const body = await bacaBodyJson(request);
    const daftarId = parseDaftarId(body.ids);

    if (daftarId.length === 0) {
        return galat("Pilih minimal satu kategori", 400);
    }

    try {
        // Folder urut nama, "Tanpa folder" paling akhir. Kategori urut nama di dalam folder.
        const hasilKategori = await query(
            `SELECT k.id_kategori, k.nama, f.id_folder, f.nama AS nama_folder
             FROM kategori k
             LEFT JOIN folder f ON f.id_folder = k.id_folder
             WHERE k.id_pengguna = $1 AND k.dihapus_pada IS NULL AND k.id_kategori = ANY($2::int[])
             ORDER BY (f.nama IS NULL), LOWER(f.nama), LOWER(k.nama)`,
            [pengguna.id_pengguna, daftarId]
        );

        if (hasilKategori.rows.length === 0) {
            return galat("Kategori tidak ditemukan", 404);
        }

        const hasilTugas = await query(
            `SELECT id_kategori, judul, prioritas, level, status, TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline
             FROM tugas
             WHERE id_pengguna = $1 AND dihapus_pada IS NULL AND status <> 'Selesai'
               AND id_kategori = ANY($2::int[])
             ORDER BY deadline, id_tugas`,
            [pengguna.id_pengguna, hasilKategori.rows.map((kategori) => kategori.id_kategori)]
        );

        const hasilHari = await query("SELECT TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD') AS hari_ini");

        // Kelompokkan per folder, urutan dari query dipertahankan.
        const bagian = [];

        for (const kategori of hasilKategori.rows) {
            let kelompok = bagian.find((item) => item.idFolder === kategori.id_folder);

            if (!kelompok) {
                kelompok = { idFolder: kategori.id_folder, folder: kategori.nama_folder, kategori: [] };
                bagian.push(kelompok);
            }

            kelompok.kategori.push({
                nama: kategori.nama,
                tugas: hasilTugas.rows
                    .filter((tugas) => tugas.id_kategori === kategori.id_kategori)
                    .map(({ judul, deadline, prioritas, level, status }) => ({ judul, deadline, prioritas, level, status })),
            });
        }

        return Response.json({
            pengguna: pengguna.nama,
            hariIni: hasilHari.rows[0].hari_ini,
            bagian: bagian.map(({ folder, kategori }) => ({ folder, kategori })),
        });
    } catch (error) {
        console.error("Gagal menyiapkan data PDF:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}