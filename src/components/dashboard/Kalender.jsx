"use client";

import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import useTersimpan from "@/hooks/useTersimpan";
import { geserBulan, geserTanggal } from "@/lib/date";
import { formatKalender } from "@/lib/format";

const NAMA_HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const WARNA_TITIK = {
    Terlambat: "bg-status-terlambat",
    "Belum selesai": "bg-status-proses",
    Selesai: "bg-status-selesai",
};
const GAYA_NAVIGASI =
    "grid size-11 place-items-center rounded-full border border-line hover:bg-mint disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";

export default function Kalender({ tugas, hariIni }) {
    const bulanIni = hariIni.slice(0, 7);

    // Rentang: 2 bulan sebelum bulan ini sampai bulan deadline terjauh.
    const bulanAwal = geserBulan(bulanIni, -2);
    const bulanAkhir = tugas.reduce((akhir, item) => {
        const bulanTugas = item.deadline.slice(0, 7);
        return bulanTugas > akhir ? bulanTugas : akhir;
    }, bulanIni);

    // Tanggal terpilih diingat selama sesi, asalkan masih di dalam rentang.
    const [dipilih, setDipilih] = useTersimpan("tanggal-kalender", hariIni, {
        sesi: true,
        cekSah: (tanggal) =>
            /^\d{4}-\d{2}-\d{2}$/.test(tanggal) && tanggal.slice(0, 7) >= bulanAwal && tanggal.slice(0, 7) <= bulanAkhir,
    });

    // Bulan yang tampil selalu mengikuti tanggal yang dipilih.
    const bulan = dipilih.slice(0, 7);

    const perTanggal = new Map();

    for (const item of tugas) {
        perTanggal.set(item.deadline, [...(perTanggal.get(item.deadline) ?? []), item]);
    }

    // Grid dimulai hari Senin dan diisi penuh per minggu.
    const tanggalSatu = `${bulan}-01`;
    const awalKosong = (new Date(`${tanggalSatu}T00:00:00Z`).getUTCDay() + 6) % 7;
    const jumlahHari = Number(geserTanggal(`${geserBulan(bulan, 1)}-01`, -1).slice(-2));
    const jumlahSel = Math.ceil((awalKosong + jumlahHari) / 7) * 7;
    const daftarTanggal = Array.from({ length: jumlahSel }, (_, i) => geserTanggal(tanggalSatu, i - awalKosong));

    const tugasDipilih = perTanggal.get(dipilih) ?? [];

    function cekTerlambat(item) {
        return item.status !== "Selesai" && item.deadline < hariIni;
    }

    function jenisTitik(item) {
        if (item.status === "Selesai") return "Selesai";
        return cekTerlambat(item) ? "Terlambat" : "Belum selesai";
    }

    // Pindah bulan: pilih hari ini, atau tanggal bertugas pertama di bulan itu.
    function pindahBulan(arah) {
        const tujuan = geserBulan(bulan, arah);
        const adaTugas = [...perTanggal.keys()].sort().find((tanggal) => tanggal.startsWith(tujuan));

        setDipilih(tujuan === bulanIni ? hariIni : (adaTugas ?? `${tujuan}-01`));
    }

    return (
        <section className="grid min-w-0 gap-5 rounded-card bg-paper p-4 shadow-card sm:p-6 lg:col-span-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="flex items-center gap-2 text-lg font-semibold">
                        <CalendarDays className="size-5" aria-hidden="true" />
                        {formatKalender(tanggalSatu, { month: "long", year: "numeric" })}
                    </h3>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setDipilih(hariIni)}
                            className="h-11 rounded-full bg-sun-soft px-4 text-sm font-semibold hover:bg-sun"
                        >
                            Hari ini
                        </button>
                        <button
                            type="button"
                            onClick={() => pindahBulan(-1)}
                            disabled={bulan <= bulanAwal}
                            aria-label="Bulan sebelumnya"
                            className={GAYA_NAVIGASI}
                        >
                            <ChevronLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => pindahBulan(1)}
                            disabled={bulan >= bulanAkhir}
                            aria-label="Bulan berikutnya"
                            className={GAYA_NAVIGASI}
                        >
                            <ChevronRight className="size-4" />
                        </button>
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                    {NAMA_HARI.map((hari) => (
                        <span key={hari} className="pb-1 text-xs font-semibold text-ink-soft">
                            {hari}
                        </span>
                    ))}

                    {daftarTanggal.map((tanggal) => {
                        const daftar = perTanggal.get(tanggal) ?? [];
                        const aktif = tanggal === dipilih;
                        const bulanTanggal = tanggal.slice(0, 7);
                        let gaya = daftar.length ? "bg-mist hover:bg-mint" : "hover:bg-mint";

                        if (tanggal === hariIni) gaya = "bg-sun-soft hover:bg-sun";
                        if (aktif) gaya = "bg-brand-600 text-white";

                        return (
                            <button
                                key={tanggal}
                                type="button"
                                onClick={() => setDipilih(tanggal)}
                                disabled={bulanTanggal < bulanAwal || bulanTanggal > bulanAkhir}
                                aria-pressed={aktif}
                                aria-label={`${formatKalender(tanggal, { day: "numeric", month: "long" })}, ${daftar.length} tugas`}
                                className={`flex h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-sm font-semibold sm:h-16 ${gaya} ${
                                    bulanTanggal !== bulan ? "opacity-40" : ""
                                }`}
                            >
                                {Number(tanggal.slice(-2))}

                                <span className="flex h-2 items-center gap-0.5">
                                    {daftar.slice(0, 3).map((item) => (
                                        <span
                                            key={item.id_tugas}
                                            className={`size-1.5 rounded-full ${aktif ? "bg-white" : WARNA_TITIK[jenisTitik(item)]}`}
                                        />
                                    ))}
                                    {daftar.length > 3 && <span className="text-[0.625rem] leading-none">+{daftar.length - 3}</span>}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                    {Object.entries(WARNA_TITIK).map(([nama, warna]) => (
                        <li key={nama} className="flex items-center gap-1.5">
                            <span className={`size-2 rounded-full ${warna}`} />
                            {nama}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Di layar lebar tinggi panel mengikuti grid, daftar panjang di-scroll. */}
            <div className="relative min-w-0 rounded-2xl bg-mist">
                <div className="flex flex-col p-4 lg:absolute lg:inset-0">
                    <h4 className="font-semibold">
                        {formatKalender(dipilih, { weekday: "long", day: "numeric", month: "long" })}
                    </h4>
                    <p className="text-sm text-ink-soft" aria-live="polite">
                        {tugasDipilih.length ? `${tugasDipilih.length} tugas` : "Tidak ada deadline di tanggal ini."}
                    </p>

                    <ul className="mt-3 min-h-0 space-y-2 overflow-y-auto">
                        {tugasDipilih.map((item) => (
                            <li key={item.id_tugas}>
                                <Link
                                    href={`/tugas/${item.id_tugas}`}
                                    className="flex items-center gap-3 rounded-2xl bg-paper p-3 hover:bg-mint"
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold" title={item.judul}>{item.judul}</span>
                                        <span className="mt-1 block truncate text-xs text-ink-soft">{item.letak}</span>
                                    </span>
                                    <span className="shrink-0">
                                        <StatusBadge status={cekTerlambat(item) ? "Terlambat" : item.status} />
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}