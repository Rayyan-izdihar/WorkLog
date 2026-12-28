import { Flag } from "lucide-react";

const WARNA = {
    Tinggi: "text-status-terlambat",
    Normal: "text-brand-600",
    Rendah: "text-ink-soft",
};

// Prioritas ditampilkan sebagai ikon bendera dan teks, agar berbeda dari lencana Level.
// className: misalnya untuk mengatur tata letak di tempat pemakaian.
export default function PrioritasBadge({ prioritas, className = "" }) {
    return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${WARNA[prioritas]} ${className}`}>
            <Flag className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only">Prioritas </span>
            {prioritas}
        </span>
    );
}
