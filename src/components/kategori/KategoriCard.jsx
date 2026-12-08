import Link from "next/link";
import { CalendarClock, CircleCheck, Folder, Pencil, Trash2 } from "lucide-react";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { formatTanggal } from "@/lib/date";

// Menentukan teks, warna, dan ikon keterangan deadline di bagian bawah kartu.
function getInfoDeadline(kategori) {
    if (kategori.total === 0) {
        return { teks: "Belum ada tugas", rincian: null, gaya: "bg-mist text-ink-soft", ikon: CalendarClock };
    }

    if (kategori.belum_selesai === 0) {
        return { teks: "Semua tugas selesai", rincian: null, gaya: "bg-brand-50 text-brand-700", ikon: CircleCheck };
    }

    const sisaHari = kategori.sisa_hari;
    const rincian = `Deadline terdekat: ${formatTanggal(kategori.deadline_terdekat)}`;

    if (sisaHari < 0) {
        return { teks: `Terlambat ${-sisaHari} hari`, rincian, gaya: "bg-coral-soft text-status-terlambat", ikon: CalendarClock };
    }

    if (sisaHari === 0) {
        return { teks: "Deadline hari ini", rincian, gaya: "bg-sun-soft text-amber-700", ikon: CalendarClock };
    }

    if (sisaHari === 1) {
        return { teks: "Deadline besok", rincian, gaya: "bg-sun-soft text-amber-700", ikon: CalendarClock };
    }

    return { teks: `${sisaHari} hari lagi`, rincian, gaya: "bg-brand-50 text-brand-700", ikon: CalendarClock };
}

// Satu kartu kategori. Seluruh kartu adalah tautan ke daftar tugasnya,
// sedangkan tombol edit dan hapus diberi relative z-10 agar tetap bisa diklik.
export default function KategoriCard({ kategori, onEdit, onHapus }) {
    const infoDeadline = getInfoDeadline(kategori);
    const IkonDeadline = infoDeadline.ikon;

    return (
        <Card className="relative flex flex-col justify-between gap-5 transition-shadow hover:shadow-lg">
            <Link
                href={`/kategori/${kategori.id_kategori}`}
                aria-label={`Buka kategori ${kategori.nama}`}
                className="absolute inset-0 rounded-card"
            />

            <div className="flex items-start gap-4">
                <span
                    className="grid size-12 shrink-0 place-items-center rounded-2xl text-white"
                    style={{ backgroundColor: kategori.warna }}
                >
                    <Folder className="size-6" />
                </span>

                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-semibold">{kategori.nama}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">
                        {kategori.deskripsi || "Tanpa deskripsi"}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-mist px-4 py-3">
                    <p className="text-2xl font-semibold">{kategori.total}</p>
                    <p className="text-xs text-ink-soft">Total tugas</p>
                </div>
                <div className="rounded-2xl bg-mist px-4 py-3">
                    <p className="text-2xl font-semibold">{kategori.belum_selesai}</p>
                    <p className="text-xs text-ink-soft">Belum selesai</p>
                </div>
            </div>

            <div className={`flex items-start gap-3 rounded-2xl px-4 py-3 text-sm ${infoDeadline.gaya}`}>
                <IkonDeadline className="mt-0.5 size-5 shrink-0" />
                <div>
                    <p className="font-semibold">{infoDeadline.teks}</p>
                    {infoDeadline.rincian && <p className="text-xs opacity-80">{infoDeadline.rincian}</p>}
                </div>
            </div>

            <div className="relative z-10 flex justify-end gap-2">
                <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEdit(kategori)}>
                    Edit
                </Button>
                <Button variant="ghost" size="sm" icon={Trash2} onClick={() => onHapus(kategori)}>
                    Hapus
                </Button>
            </div>
        </Card>
    );
}