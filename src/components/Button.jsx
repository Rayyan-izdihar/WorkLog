import Link from "next/link";
import { LoaderCircle } from "lucide-react";

const VARIANTS = {
    primary: "bg-brand-600 text-white hover:bg-brand-700",
    secondary: "bg-mint text-brand-700 hover:bg-brand-100",
    outline: "border border-line bg-paper text-ink hover:bg-mist",
    danger: "bg-status-terlambat text-white hover:opacity-90",
    ghost: "text-ink-soft hover:bg-mint hover:text-brand-600",
    dangerGhost: "text-status-terlambat hover:bg-coral-soft",
    dangerSoft: "bg-coral-soft text-status-terlambat hover:bg-status-terlambat hover:text-white",
    sun: "bg-sun text-ink hover:opacity-90",
};

const SIZES = {
    sm: "rounded-control px-3.5 py-2 text-sm",
    md: "rounded-control px-5 py-2.5",
    lg: "rounded-control px-6 py-3",
    icon: "size-11 shrink-0 rounded-full",
};

// Tombol dasar.
// icon: komponen ikon dari lucide-react (opsional).
// loading: menampilkan putaran dan menonaktifkan tombol saat proses berjalan.
// size="icon": tombol bulat tanpa teks (wajib diberi aria-label).
// isi: ikon diwarnai penuh.
// href: jika diisi, hasilnya tautan (Link) dengan tampilan tombol.
export default function Button({ variant = "primary", size = "md", loading = false, icon: Icon, isi = false, href, className = "", children, ...props }) {
    const gaya = `inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
    const ikon = Icon && <Icon className="size-5" fill={isi ? "currentColor" : "none"} />;

    if (href) {
        return (
            <Link href={href} {...props} className={gaya}>
                {ikon}
                {children}
            </Link>
        );
    }

    return (
        <button
            type="button"
            {...props}
            disabled={loading || props.disabled}
            className={gaya}
        >
            {loading ? <LoaderCircle className="size-5 animate-spin" /> : ikon}
            {children}
        </button>
    );
}
