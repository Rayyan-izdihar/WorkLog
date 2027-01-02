import Link from "next/link";
import { CalendarClock, CircleCheck, Folder, Pencil, Trash2 } from "lucide-react";
import Card from "@/components/Card";
import ActionMenu from "@/components/ActionMenu";
import Checkbox from "@/components/Checkbox";
import { formatTanggal } from "@/lib/format";

// Menentukan teks, tanggal, warna, dan ikon keterangan deadline.
// Urutan prioritas: kosong -> semua selesai -> ada yang terlambat -> hari ini/besok -> sisa hari.
// rincian = baris kedua kecil (tanggal). Semua kotak tingginya sama, jadi kartu tetap rapi.
function getInfoDeadline(kategori) {
    if (kategori.total === 0) {
        return { teks: "Belum ada tugas", rincian: null, gaya: "bg-mist text-ink-soft", ikon: CalendarClock };
    }

    if (kategori.belum_selesai === 0) {
        return { teks: "Semua tugas selesai", rincian: null, gaya: "bg-brand-50 text-brand-700", ikon: CircleCheck };
    }

    const tanggal = formatTanggal(kategori.deadline_terdekat);

    // Merah: hanya jumlah tugas terlambat + deadline terdekat.
    if (kategori.terlambat > 0) {
        return {
            teks: `${kategori.terlambat} tugas terlambat`,
            rincian: `Deadline terdekat: ${tanggal}`,
            gaya: "bg-coral-soft text-status-terlambat",
            ikon: CalendarClock,
        };
    }

    // Kuning: deadline hari ini atau besok, hanya tanggal.
    if (kategori.sisa_hari === 0) {
        return { teks: "Deadline hari ini", rincian: tanggal, gaya: "bg-sun-soft text-amber-700", ikon: CalendarClock };
    }

    if (kategori.sisa_hari === 1) {
        return { teks: "Deadline besok", rincian: tanggal, gaya: "bg-sun-soft text-amber-700", ikon: CalendarClock };
    }

    // Hijau: masih lama, tampil sisa hari + tanggal.
    return { teks: `${kategori.sisa_hari} hari lagi`, rincian: tanggal, gaya: "bg-brand-50 text-brand-700", ikon: CalendarClock };
}

// Satu kartu kategori.
// Area tautan ke daftar tugas HANYA bagian atas (header + deskripsi), dibatasi garis pemisah.
// Statistik dan info deadline di bawah garis bukan bagian dari tautan.
// Menu titik tiga diberi relative z-10 agar tetap bisa diklik di atas tautan.
// letak (opsional): nama folder, ditampilkan kecil di bawah nama. Dipakai saat melihat "Semua kategori".
// modePilih: klik di mana saja pada kartu memilihnya, dan menu titik tiga diganti kotak centang.
export default function KategoriCard({ kategori, letak = null, modePilih = false, dipilih = false, onPilih, onEdit, onHapus }) {
    const infoDeadline = getInfoDeadline(kategori);
    const IkonDeadline = infoDeadline.ikon;

    const selesai = kategori.total - kategori.belum_selesai;
    const persen = kategori.total > 0 ? Math.round((selesai / kategori.total) * 100) : 0;

    return (
        <Card
            onClick={modePilih ? () => onPilih(!dipilih) : undefined}
            className={`flex h-full flex-col gap-4 ${modePilih ? "cursor-pointer" : ""} ${dipilih ? "ring-2 ring-brand-500" : ""}`}
        >
            {/* Area tautan: header + deskripsi. Negatif margin + padding dipakai agar efek hover punya ruang napas. */}
            <div className="relative -m-3 flex flex-col gap-4 rounded-2xl p-3">
                {!modePilih && (
                    <Link
                        href={`/kategori/${kategori.id_kategori}`}
                        aria-label={`Buka kategori ${kategori.nama}`}
                        className="absolute inset-0 rounded-2xl"
                        title={kategori.nama}
                    />
                )}

                {/* Header: ikon, nama, menu titik tiga di kanan atas */}
                <div className="flex items-center gap-4">
                    <span
                        className="grid size-12 shrink-0 place-items-center rounded-2xl text-white"
                        style={{ backgroundColor: kategori.warna }}
                    >
                        <Folder className="size-6" />
                    </span>

                    <div className="min-w-0 flex-1">
                        <h2 className="truncate text-lg font-semibold">
                            {kategori.nama}
                        </h2>

                        {letak && (
                            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-ink-soft" title={letak}>
                                <Folder className="size-3.5 shrink-0" />
                                {letak}
                            </p>
                        )}
                    </div>

                    {modePilih ? (
                        <span className="grid size-10 shrink-0 place-items-center">
                            <Checkbox checked={dipilih} onChange={onPilih} label={`Pilih kategori ${kategori.nama}`} />
                        </span>
                    ) : (
                        <ActionMenu
                            label={`Menu kategori ${kategori.nama}`}
                            items={[
                                { label: "Edit", icon: Pencil, onClick: () => onEdit(kategori) },
                                { label: "Hapus", icon: Trash2, onClick: () => onHapus(kategori), danger: true },
                            ]}
                        />
                    )}
                </div>

                {/* Deskripsi: teks biasa, maksimal 2 baris lalu "..." */}
                <p
                    className={`line-clamp-2 text-sm ${kategori.deskripsi ? "text-ink-soft" : "text-ink-soft/70 italic"}`}
                    title={kategori.deskripsi || undefined}
                >
                    {kategori.deskripsi || "Tanpa deskripsi"}
                </p>
            </div>

            <hr className="mt-auto border-line" />

            {/* Statistik + progres */}
            <div className="rounded-2xl px-4 py-4" style={{ backgroundColor: `${kategori.warna}1A` }}>
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-2xl leading-none font-semibold">{kategori.total}</p>
                        <p className="mt-1.5 text-xs text-ink-soft">Total tugas</p>
                    </div>

                    <div className="text-right">
                        <p className="text-2xl leading-none font-semibold">{kategori.belum_selesai}</p>
                        <p className="mt-1.5 text-xs text-ink-soft">Belum selesai</p>
                    </div>
                </div>

                <div
                    role="progressbar"
                    aria-label="Persentase tugas selesai"
                    aria-valuenow={persen}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="mt-4 h-2 overflow-hidden rounded-full bg-white/80"
                >
                    <div className="h-full rounded-full" style={{ width: `${persen}%`, backgroundColor: kategori.warna }} />
                </div>

                <p className="mt-2 text-xs text-ink-soft">{persen}% selesai</p>
            </div>

            {/* Info deadline: tinggi tetap supaya semua kartu sejajar */}
            <div className={`flex h-14 items-center gap-3 rounded-2xl px-4 ${infoDeadline.gaya}`}>
                <IkonDeadline className="size-5 shrink-0" />
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{infoDeadline.teks}</p>
                    {infoDeadline.rincian && <p className="truncate text-xs opacity-80">{infoDeadline.rincian}</p>}
                </div>
            </div>
        </Card>
    );
}
