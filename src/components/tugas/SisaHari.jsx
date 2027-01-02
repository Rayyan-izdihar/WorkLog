import { getInfoSisaHari } from "@/lib/format";

const NADA_STYLES = {
    terlambat: "text-status-terlambat",
    segera: "text-amber-700",
    aman: "text-ink-soft",
};

// Keterangan sisa hari menuju deadline, misalnya "3 hari lagi" atau "Terlambat 2 hari".
// Tugas yang sudah selesai tidak perlu keterangan ini.
export default function SisaHari({ sisaHari, status, className = "" }) {
    if (status === "Selesai") {
        return null;
    }

    const info = getInfoSisaHari(sisaHari);

    return <span className={`text-xs font-medium ${NADA_STYLES[info.nada]} ${className}`}>{info.teks}</span>;
}
