import { CircleCheck, CircleDashed, Clock, TriangleAlert } from "lucide-react";

// status: "Belum", "Proses", "Selesai", atau "Terlambat".
// "Terlambat" bukan nilai di database, melainkan status turunan:
// deadline sudah lewat dan tugas belum selesai.
export const STATUS_STYLES = {
    Belum: { className: "bg-status-belum/15 text-status-belum", icon: CircleDashed },
    Proses: { className: "bg-status-proses/15 text-amber-700", icon: Clock },
    Selesai: { className: "bg-status-selesai/15 text-status-selesai", icon: CircleCheck },
    Terlambat: { className: "bg-status-terlambat/15 text-status-terlambat", icon: TriangleAlert },
};

export default function StatusBadge({ status }) {
    const style = STATUS_STYLES[status];

    if (!style) {
        return null;
    }

    const Icon = style.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}
        >
            <Icon className="size-3.5" />
            {status}
        </span>
    );
}