const LEVEL_STYLES = {
    Mudah: "bg-brand-50 text-brand-700",
    Sedang: "bg-sun-soft text-amber-700",
    Sulit: "bg-coral-soft text-status-terlambat",
};

// level boleh kosong (tugas tanpa level), maka ditampilkan tanda "-".
export default function LevelBadge({ level }) {
    if (!level) {
        return <span className="text-sm text-ink-soft">-</span>;
    }

    return (
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${LEVEL_STYLES[level]}`}>
            {level}
        </span>
    );
}
