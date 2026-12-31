import { Flag } from "lucide-react";

// Contoh tampilan "Urutan pengerjaan". Semua isinya hanya contoh.
// Nilai = poin deadline + prioritas + level.
const TUGAS = [
    { judul: "Laporan praktikum", letak: "Kuliah / Sistem Operasi", waktu: "Terlambat 1 hari", prioritas: "Normal", nilai: 9, warna: "bg-status-terlambat" },
    { judul: "Rancangan basis data", letak: "Kuliah / Basis Data", waktu: "Hari ini", prioritas: "Tinggi", nilai: 9, warna: "bg-sun" },
    { judul: "Revisi proposal", letak: "Kerja / Proyek", waktu: "Besok", prioritas: "Normal", nilai: 7, warna: "bg-brand-500" },
];

export default function PratinjauDashboard() {
    return (
        <figure className="rounded-card bg-paper p-5 text-ink shadow-card sm:p-6">
            <figcaption className="font-heading text-lg font-semibold">Contoh urutan pengerjaan</figcaption>
            <ol className="mt-4 space-y-3">
                {TUGAS.map((t) => (
                    <li key={t.judul} className="flex items-center gap-3 rounded-2xl bg-mist p-3">
                        <span className={`w-1.5 self-stretch rounded-full ${t.warna}`} />
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold">{t.judul}</p>
                            <p className="text-xs text-ink-soft">{t.letak}</p>
                            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs">
                                <span className="font-semibold">{t.waktu}</span>
                                <span className="flex items-center gap-1">
                                    <Flag className="size-3" aria-hidden="true" />
                                    {t.prioritas}
                                </span>
                            </p>
                        </div>
                        <p className="text-center">
                            <span className="block font-heading text-2xl font-bold text-brand-600">{t.nilai}</span>
                            <span className="text-xs text-ink-soft">nilai</span>
                        </p>
                    </li>
                ))}
            </ol>
        </figure>
    );
}