// Membungkus komponen yang tetap tampil tetapi tidak bisa dipakai (misalnya saat mode pilih).
// Klik pada area ini diteruskan ke baris di belakangnya.
// redup: false jika tampilannya tidak perlu dipudarkan (misalnya judul).
export default function Nonaktif({ aktif, redup = true, className = "", children }) {
    const gaya = aktif ? `pointer-events-none ${redup ? "opacity-50" : ""}` : "";

    return (
        <div inert={aktif} className={`${className} ${gaya}`}>
            {children}
        </div>
    );
}
