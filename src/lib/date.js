const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// Mengubah teks tanggal "2026-12-25" menjadi "25 Des 2026".
// Tanggal dari database dikirim sebagai teks (bukan objek Date) agar tidak bergeser karena zona waktu.
export function formatTanggal(isoDate) {
    const [year, month, day] = isoDate.split("-");

    return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

// Mengubah teks waktu "2026-12-25 14:30" menjadi "25 Des 2026, 14:30".
export function formatWaktu(teksWaktu) {
    const [tanggal, jam] = teksWaktu.split(" ");

    return `${formatTanggal(tanggal)}, ${jam}`;
}

// Tanggal hari ini (WITA) dalam bentuk "2026-12-25". Aman dipakai di browser maupun server.
export function hariIni() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
}

// Mengubah sisa hari menjadi teks dan "nada" warnanya.
// nada: "terlambat" (merah), "segera" (kuning, hari ini atau besok), "aman" (masih lama).
export function getInfoSisaHari(sisaHari) {
    if (sisaHari < 0) {
        return { teks: `Terlambat ${-sisaHari} hari`, nada: "terlambat" };
    }

    if (sisaHari === 0) {
        return { teks: "Hari ini", nada: "segera" };
    }

    if (sisaHari === 1) {
        return { teks: "Besok", nada: "segera" };
    }

    return { teks: `${sisaHari} hari lagi`, nada: "aman" };
}

// Tanggal "2026-12-25" digeser sekian hari.
export function geserTanggal(isoDate, jumlahHari) {
    const hasil = new Date(`${isoDate}T00:00:00Z`);
    hasil.setUTCDate(hasil.getUTCDate() + jumlahHari);

    return hasil.toISOString().slice(0, 10);
}

// Bulan "2026-12" digeser sekian bulan.
export function geserBulan(bulan, jumlahBulan) {
    const hasil = new Date(`${bulan}-01T00:00:00Z`);
    hasil.setUTCMonth(hasil.getUTCMonth() + jumlahBulan);

    return hasil.toISOString().slice(0, 7);
}

// Format tanggal bebas dalam Bahasa Indonesia, misalnya { month: "long", year: "numeric" }.
export function formatKalender(isoDate, opsi) {
    return new Intl.DateTimeFormat("id-ID", { ...opsi, timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}

// Selisih waktu sampai sekarang, misalnya "5 menit yang lalu".
export function formatWaktuLalu(waktu) {
    const detik = Math.max(0, Math.floor((Date.now() - new Date(waktu).getTime()) / 1000));

    if (detik < 60) return `${detik} detik yang lalu`;
    if (detik < 3600) return `${Math.floor(detik / 60)} menit yang lalu`;
    if (detik < 86400) return `${Math.floor(detik / 3600)} jam yang lalu`;

    const hari = Math.floor(detik / 86400);

    return hari < 30 ? `${hari} hari yang lalu` : `${Math.floor(hari / 30)} bulan yang lalu`;
}
