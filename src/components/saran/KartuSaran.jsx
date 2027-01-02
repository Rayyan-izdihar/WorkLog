import Card from "@/components/Card";
import { formatTanggal } from "@/lib/format";

// Satu saran. Dipakai di riwayat user, daftar admin, dan dashboard admin.
// penanda: elemen di pojok kanan. potong: kelas pembatas baris isi. children: tambahan di bawah isi.
export default function KartuSaran({ saran, penanda, potong = "", warna, children }) {
    return (
        <Card warna={warna} jarak="p-5" className="flex h-full flex-col">
            <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink-soft">
                        <span className="mr-2 rounded-full bg-mint px-2.5 py-0.5 font-semibold text-brand-700">
                            {saran.jenis}
                        </span>
                        {saran.pengirim && `${saran.pengirim} · `}
                        {formatTanggal(saran.tanggal)}
                    </p>
                    <h3 className="mt-2 font-semibold break-words">{saran.judul}</h3>
                </div>
                {penanda}
            </div>

            <p className={`mt-2.5 text-sm break-words whitespace-pre-line text-ink-soft ${potong}`}>{saran.isi}</p>
            {children}
        </Card>
    );
}
