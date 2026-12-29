import { query } from "@/lib/db";
import { formatTanggal, hariIni } from "@/lib/date";
import { DAFTAR_STATUS } from "@/lib/daftarPilihan";
import { formatLetak } from "@/lib/letak";

// Poin untuk menentukan tugas yang dikerjakan lebih dulu. Ubah di sini jika bobotnya mau diganti.
const POIN_PRIORITAS = { Tinggi: 4, Normal: 2, Rendah: 0 };
const POIN_LEVEL = { Sulit: 2, Sedang: 1, Mudah: 0 };

function poinDeadline(sisaHari) {
    if (sisaHari < 0) return 6;
    if (sisaHari === 0) return 5;
    if (sisaHari === 1) return 4;
    return sisaHari <= 7 ? 2 : 0;
}

function hitungPoin(tugas) {
    return poinDeadline(tugas.sisa_hari) + POIN_PRIORITAS[tugas.prioritas] + (POIN_LEVEL[tugas.level] ?? 0);
}

function teksWaktu(sisaHari) {
    if (sisaHari < 0) return `Terlambat ${-sisaHari} hari`;
    if (sisaHari === 0) return "Hari ini";
    return sisaHari === 1 ? "Besok" : `${sisaHari} hari lagi`;
}

// Tanggal "2026-12-25" digeser sekian hari.
function geserTanggal(tanggal, jumlahHari) {
    const hasil = new Date(`${tanggal}T00:00:00Z`);
    hasil.setUTCDate(hasil.getUTCDate() + jumlahHari);

    return hasil.toISOString().slice(0, 10);
}

const persen = (bagian, total) => (total === 0 ? 0 : Math.round((bagian / total) * 100));

// Semua angka dashboard dihitung dari tugas aktif (tidak di sampah) milik pengguna.
export async function ambilStatistik(idPengguna) {
    // CURRENT_DATE mengikuti tanggal WITA. date_trunc('week') dimulai hari Senin.
    const hasil = await query(
        `SELECT t.id_tugas, t.judul, t.status, t.prioritas, t.level,
                (t.deadline - CURRENT_DATE) AS sisa_hari,
                (t.selesai_pada::date - date_trunc('week', CURRENT_DATE)::date) AS selesai_dari_senin,
                (t.selesai_pada::date <= t.deadline) AS tepat_waktu,
                f.id_folder, f.nama AS nama_folder, k.nama AS nama_kategori
         FROM tugas t
         JOIN kategori k ON k.id_kategori = t.id_kategori
         LEFT JOIN folder f ON f.id_folder = k.id_folder
         WHERE t.id_pengguna = $1 AND t.dihapus_pada IS NULL AND k.dihapus_pada IS NULL
         ORDER BY t.deadline, t.judul`,
        [idPengguna]
    );

    return hitungStatistik(hasil.rows, hariIni());
}

// Data ringkas satu tugas untuk ditampilkan di dashboard.
function ringkas(tugas) {
    return {
        id_tugas: tugas.id_tugas,
        judul: tugas.judul,
        kunciFolder: tugas.id_folder ?? 0,
        letak: formatLetak(tugas.nama_folder, tugas.nama_kategori),
        sisa_hari: tugas.sisa_hari,
        prioritas: tugas.prioritas,
        level: tugas.level,
        alasan: [teksWaktu(tugas.sisa_hari), `Prioritas ${tugas.prioritas}`, tugas.level].filter(Boolean).join(" · "),
    };
}

function hitungStatistik(daftarTugas, tanggalIni) {
    const selesai = daftarTugas.filter((tugas) => tugas.status === "Selesai");

    // Urutan pengerjaan: poin tertinggi dulu. Jika sama, urutan deadline dari query dipertahankan.
    const belumSelesai = daftarTugas
        .filter((tugas) => tugas.status !== "Selesai")
        .sort((a, b) => hitungPoin(b) - hitungPoin(a))
        .map(ringkas);

    // 8 minggu terakhir, indeks 7 adalah minggu ini.
    const hariKe = (new Date(`${tanggalIni}T00:00:00Z`).getUTCDay() + 6) % 7; // 0 = Senin
    const senin = geserTanggal(tanggalIni, -hariKe);
    const mingguan = Array.from({ length: 8 }, (_, i) => ({
        label: formatTanggal(geserTanggal(senin, (i - 7) * 7)).slice(0, -5), // tanpa tahun
        jumlah: 0,
        tugas: [],
    }));

    for (const tugas of selesai) {
        const indeks = 7 + Math.floor(tugas.selesai_dari_senin / 7);

        if (mingguan[indeks]) {
            mingguan[indeks].jumlah += 1;
            mingguan[indeks].tugas.push({ ...ringkas(tugas), alasan: tugas.tepat_waktu ? "Tepat waktu" : "Terlambat" });
        }
    }

    // Deadline 7 hari ke depan, mulai besok.
    const formatHari = (tanggal, opsi) =>
        new Intl.DateTimeFormat("id-ID", { ...opsi, timeZone: "UTC" }).format(new Date(`${tanggal}T00:00:00Z`));
    const beban = Array.from({ length: 7 }, (_, i) => {
        const tanggal = geserTanggal(tanggalIni, i + 1);

        return {
            sisaHari: i + 1,
            label: formatHari(tanggal, { weekday: "short" }),
            hari: formatHari(tanggal, { weekday: "long", day: "numeric", month: "short" }),
            jumlah: belumSelesai.filter((tugas) => tugas.sisa_hari === i + 1).length,
        };
    });

    // Progres per folder, yang paling tertinggal di urutan pertama.
    const folder = new Map();

    for (const tugas of daftarTugas) {
        const kunci = tugas.id_folder ?? 0;

        if (!folder.has(kunci)) {
            folder.set(kunci, { kunci, nama: tugas.nama_folder ?? "Tanpa folder", total: 0, selesai: 0, terlambat: 0 });
        }

        const item = folder.get(kunci);
        item.total += 1;

        if (tugas.status === "Selesai") {
            item.selesai += 1;
        } else if (tugas.sisa_hari < 0) {
            item.terlambat += 1;
        }
    }

    return {
        total: daftarTugas.length,
        jumlahSelesai: selesai.length,
        persenSelesai: persen(selesai.length, daftarTugas.length),
        // null jika belum ada tugas selesai, agar tidak tampil "0%" yang menyesatkan.
        persenTepatWaktu: selesai.length ? persen(selesai.filter((t) => t.tepat_waktu).length, selesai.length) : null,
        belumSelesai,
        status: DAFTAR_STATUS.map((nama) => ({ nama, jumlah: daftarTugas.filter((t) => t.status === nama).length })),
        mingguan,
        beban,
        folder: [...folder.values()]
            .map((item) => ({ ...item, persen: persen(item.selesai, item.total) }))
            .sort((a, b) => a.persen - b.persen || b.terlambat - a.terlambat),
    };
}