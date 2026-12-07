// Kotak pemberitahuan di dalam formulir.
// jenis: "galat" (merah), "sukses" (hijau), atau "info" (kuning).
const WARNA = {
    galat: "bg-coral-soft text-status-terlambat",
    sukses: "bg-brand-50 text-brand-700",
    info: "bg-sun-soft text-ink",
};

export default function KotakPesan({ jenis, teks }) {
    if (!teks) {
        return null;
    }

    return (
        <p role="alert" className={`rounded-control px-4 py-3 text-sm ${WARNA[jenis]}`}>
            {teks}
        </p>
    );
}