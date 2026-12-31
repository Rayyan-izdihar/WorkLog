import { query } from "@/lib/db";
import { ambilPenggunaAktif } from "@/lib/auth";
import { skemaSaran } from "@/lib/validasi";
import { bacaBodyJson, galat } from "@/lib/respons";
import { BATAS_SARAN_HARIAN } from "@/lib/saran";

export async function POST(request) {
    const pengguna = await ambilPenggunaAktif();

    if (!pengguna || pengguna.peran !== "user") {
        return galat("Silakan login terlebih dahulu", 401);
    }

    const hasil = skemaSaran.safeParse(await bacaBodyJson(request));

    if (!hasil.success) {
        return galat(hasil.error.issues[0].message, 400);
    }

    const { jenis, judul, isi } = hasil.data;

    try {
        // Data hanya masuk jika kiriman hari ini masih di bawah batas.
        const simpan = await query(
            `INSERT INTO saran (id_pengguna, jenis, judul, isi)
             SELECT $1::int, $2::varchar, $3::varchar, $4::text
             WHERE (SELECT COUNT(*) FROM saran
                    WHERE id_pengguna = $1::int AND dibuat_pada::date = CURRENT_DATE) < $5`,
            [pengguna.id_pengguna, jenis, judul, isi, BATAS_SARAN_HARIAN]
        );

        if (simpan.rowCount === 0) {
            return galat(`Maksimal ${BATAS_SARAN_HARIAN} saran per hari. Coba lagi besok.`, 429);
        }

        return Response.json({ pesan: "Saran terkirim. Terima kasih!" }, { status: 201 });
    } catch (error) {
        console.error("Gagal menyimpan saran:", error);
        return galat("Terjadi kesalahan pada server", 500);
    }
}
