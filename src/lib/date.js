// Tanggal hari ini (WITA) dalam bentuk "2026-12-25". Aman dipakai di browser maupun server.
export function hariIni() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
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
