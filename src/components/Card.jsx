// Kartu putih dasar yang dipakai di semua halaman.
// warna dan jarak dipakai untuk mengganti bawaan; className untuk tambahan lain.
export default function Card({ warna = "bg-paper shadow-card", jarak = "p-6", className = "", children, ...props }) {
    return (
        <div className={`rounded-card ${warna} ${jarak} ${className}`} {...props}>
            {children}
        </div>
    );
}
