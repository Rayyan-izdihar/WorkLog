// Kartu putih dasar yang dipakai di semua halaman.
// className tambahan bisa dikirim untuk mengatur jarak atau ukuran.
export default function Card({ className = "", children, ...props }) {
    return (
        <div className={`rounded-card bg-paper p-6 shadow-card ${className}`} {...props}>
            {children}
        </div>
    );
}