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