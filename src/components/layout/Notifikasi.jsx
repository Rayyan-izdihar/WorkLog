"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarClock, CircleAlert, Clock3 } from "lucide-react";
import { useToast } from "@/components/layout/ToastProvider";
import useClickOutside from "@/hooks/useClickOutside";
import { EVENT_DATA_BERUBAH, kirimJson } from "@/lib/kirimJson";
import { formatLetak } from "@/lib/letak";

const GAYA_TAHAP = {
    terlambat: { ikon: CircleAlert, warna: "bg-coral-soft text-status-terlambat" },
    hari_ini: { ikon: Clock3, warna: "bg-sun-soft text-ink" },
    besok: { ikon: CalendarClock, warna: "bg-brand-50 text-brand-700" },
};

function getPesan({ tahap, hari_terlambat }) {
    if (tahap === "terlambat") {
        return `Terlambat ${hari_terlambat} hari:`;
    }

    return tahap === "hari_ini" ? "Deadline hari ini:" : "Deadline besok:";
}

// Lonceng notifikasi di header. Data dimuat saat pindah halaman, saat panel dibuka,
// saat kembali ke tab browser, dan setelah ada data yang berubah.
export default function Notifikasi() {
    const [open, setOpen] = useState(false);
    const [data, setData] = useState(null);
    const [error, setError] = useState(false);
    const pathname = usePathname();
    const { showToast } = useToast();
    const wadahRef = useRef(null);
    const nomorRef = useRef(0);

    // Hanya jawaban dari permintaan terakhir yang dipakai.
    const muat = useCallback(async () => {
        const nomor = ++nomorRef.current;

        try {
            const respons = await fetch("/api/notifikasi", { cache: "no-store" });

            if (!respons.ok) {
                throw new Error("gagal");
            }

            const hasil = await respons.json();

            if (nomor === nomorRef.current) {
                setData(hasil);
                setError(false);
            }
        } catch {
            if (nomor === nomorRef.current) {
                setError(true);
            }
        }
    }, []);

    useEffect(() => {
        muat();
    }, [muat, pathname]);

    useEffect(() => {
        window.addEventListener("focus", muat);
        window.addEventListener(EVENT_DATA_BERUBAH, muat);

        return () => {
            window.removeEventListener("focus", muat);
            window.removeEventListener(EVENT_DATA_BERUBAH, muat);
        };
    }, [muat]);

    useClickOutside(wadahRef, () => setOpen(false), open);

    const daftar = data?.daftar ?? [];
    const belumDibaca = data?.belumDibaca ?? 0;

    function toggle() {
        if (!open) {
            muat();
        }

        setOpen(!open);
    }

    async function tandai(body) {
        const { ok, data: hasil } = await kirimJson("/api/notifikasi/baca", "POST", body);

        if (!ok) {
            showToast(hasil.pesan, "error");
        }
    }

    function handleKlik(item) {
        setOpen(false);

        if (item.belum_dibaca) {
            tandai({ id: item.id_tugas });
        }
    }

    function renderIsi() {
        if (error || !data) {
            return (
                <p className="px-4 py-8 text-center text-sm text-ink-soft">
                    {error ? "Notifikasi gagal dimuat. Coba lagi." : "Memuat..."}
                </p>
            );
        }

        if (daftar.length === 0) {
            return <p className="px-4 py-8 text-center text-sm text-ink-soft">Tidak ada deadline yang mendesak.</p>;
        }

        return (
            <ul className="max-h-[55vh] space-y-1 overflow-y-auto">
                {daftar.map((item) => {
                    const { ikon: Ikon, warna } = GAYA_TAHAP[item.tahap];

                    return (
                        <li key={item.id_tugas}>
                            <Link
                                href={`/tugas/${item.id_tugas}`}
                                onClick={() => handleKlik(item)}
                                className={`flex items-start gap-3 rounded-xl p-3 hover:bg-mint ${
                                    item.belum_dibaca ? "bg-brand-50/60" : ""
                                }`}
                            >
                                <span className={`grid size-9 shrink-0 place-items-center rounded-full ${warna}`}>
                                    <Ikon className="size-[1.125rem]" />
                                </span>

                                <span className="min-w-0 flex-1 text-sm">
                                    <span className="block break-words">
                                        <span className="font-semibold">{getPesan(item)}</span> {item.judul}
                                    </span>

                                    <span className="mt-1 block truncate text-xs text-ink-soft">
                                        Letak: {formatLetak(item.nama_folder, item.nama_kategori)}
                                    </span>
                                </span>

                                {item.belum_dibaca && (
                                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand-600">
                                        <span className="sr-only">Belum dibaca</span>
                                    </span>
                                )}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        );
    }

    return (
        <div ref={wadahRef} className="md:relative">
            <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-label={`Notifikasi, ${belumDibaca} belum dibaca`}
                className="relative grid size-11 place-items-center rounded-full bg-mist text-ink hover:bg-mint"
            >
                <Bell className="size-5" />

                {belumDibaca > 0 && (
                    <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-status-terlambat px-1 text-[0.65rem] font-bold text-white ring-2 ring-paper">
                        {belumDibaca > 10 ? "10+" : belumDibaca}
                    </span>
                )}
            </button>

            {open && (
                <div className="fixed inset-x-3 top-20 z-40 rounded-2xl bg-paper p-2 shadow-card ring-1 ring-line md:absolute md:inset-x-auto md:top-full md:right-0 md:mt-3 md:w-96">
                    <div className="flex items-center justify-between gap-3 px-3 py-2">
                        <h2 className="font-semibold">Notifikasi</h2>

                        <button
                            type="button"
                            onClick={() => tandai({ semua: true })}
                            disabled={belumDibaca === 0}
                            className="rounded-full px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-mint disabled:opacity-40 disabled:hover:bg-transparent"
                        >
                            Tandai semua dibaca
                        </button>
                    </div>

                    <hr className="mb-1 border-line" />

                    {renderIsi()}
                </div>
            )}
        </div>
    );
}
