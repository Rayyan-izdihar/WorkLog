const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// Mengubah teks tanggal "2026-12-25" menjadi "25 Des 2026".
// Tanggal dari database dikirim sebagai teks (bukan objek Date) agar tidak bergeser karena zona waktu.
export function formatTanggal(isoDate) {
    const [year, month, day] = isoDate.split("-");

    return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}