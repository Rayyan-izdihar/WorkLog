import { CircleAlert, CircleCheck, Info } from "lucide-react";

// Kotak pemberitahuan di dalam formulir.
// jenis: "galat" (merah), "sukses" (hijau), atau "info" (kuning).
const GAYA = {
    galat: { warna: "bg-coral-soft text-status-terlambat", Ikon: CircleAlert },
    sukses: { warna: "bg-brand-50 text-brand-700", Ikon: CircleCheck },
    info: { warna: "bg-sun-soft text-ink", Ikon: Info },
};

export default function KotakPesan({ jenis, teks }) {
    if (!teks) {
        return null;
    }

    const { warna, Ikon } = GAYA[jenis];

    return (
        <p role="alert" className={`flex items-start gap-3 rounded-control px-4 py-3 text-sm ${warna}`}>
            <Ikon className="size-5 shrink-0" />
            <span>{teks}</span>
        </p>
    );
}