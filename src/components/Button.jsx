import { LoaderCircle } from "lucide-react";

const VARIANTS = {
    primary: "bg-brand-600 text-white hover:bg-brand-700",
    secondary: "bg-mint text-brand-700 hover:bg-brand-100",
    outline: "border border-line bg-paper text-ink hover:bg-mist",
    danger: "bg-status-terlambat text-white hover:opacity-90",
    ghost: "text-ink-soft hover:bg-mint hover:text-brand-600",
    dangerGhost: "text-status-terlambat hover:bg-coral-soft",
};

const SIZES = {
    sm: "px-3.5 py-2 text-sm",
    md: "px-5 py-2.5",
    lg: "px-6 py-3",
};

// Tombol dasar.
// icon: komponen ikon dari lucide-react (opsional).
// loading: menampilkan putaran dan menonaktifkan tombol saat proses berjalan.
export default function Button({ variant = "primary", size = "md", loading = false, icon: Icon, className = "", children, ...props }) {
    return (
        <button
            type="button"
            {...props}
            disabled={loading || props.disabled}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-control font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
        >
            {loading ? <LoaderCircle className="size-5 animate-spin" /> : Icon && <Icon className="size-5" />}
            {children}
        </button>
    );
}