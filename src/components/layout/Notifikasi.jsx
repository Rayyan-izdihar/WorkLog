"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarClock, CircleAlert, Clock3, Trash2 } from "lucide-react";
import Button from "@/components/Button";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/layout/ToastProvider";
import useClickOutside from "@/hooks/useClickOutside";
import { formatWaktuLalu } from "@/lib/date";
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
    const [konfirmasi, setKonfirmasi] = useState(false); // konfirmasi "Hapus semua"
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

    // Selama panel terbuka, render ulang tiap detik agar "… yang lalu" ikut berjalan.
    const [, setDetak] = useState(0);

    useEffect(() => {
        if (!open) return;

        const pewaktu = setInterval(() => setDetak((lama) => lama + 1), 1000);

        return () => clearInterval(pewaktu);
    }, [open]);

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

    async function hapus(body) {
        const { ok, data: hasil } = await kirimJson("/api/notifikasi", "DELETE", body);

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
            <ul className="max-h-[55vh] divide-y divide-line overflow-y-auto [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin]">
                {daftar.map((item) => {
                    const { ikon: Ikon, warna } = GAYA_TAHAP[item.tahap];

                    return (
                        <li
                            key={item.id_tugas}
                            className={`flex items-start gap-1 pr-2 hover:bg-mint ${
                                item.belum_dibaca ? "bg-brand-50/60" : ""
                            }`}
                        >
                            <Link
                                href={`/tugas/${item.id_tugas}`}
                                onClick={() => handleKlik(item)}
                                className="flex min-w-0 flex-1 items-start gap-3 py-3 pl-3"
                            >
                                <span className={`relative grid size-9 shrink-0 place-items-center rounded-full ${warna}`}>
                                    <Ikon className="size-[1.125rem]" />
                                    {item.belum_dibaca && (
                                        <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-brand-600 ring-2 ring-paper">
                                            <span className="sr-only">Belum dibaca</span>
                                        </span>
                                    )}
                                </span>

                                <span className="min-w-0 flex-1">
                                    <span className="block text-xs text-ink-soft">
                                        <span className="font-semibold text-ink">{getPesan(item).slice(0, -1)}</span>
                                        {" · "}
                                        {formatWaktuLalu(item.waktu)}
                                    </span>
                                    <span className="mt-0.5 line-clamp-2 text-sm font-semibold break-words">
                                        {item.judul}
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs text-ink-soft">
                                        {formatLetak(item.nama_folder, item.nama_kategori)}
                                    </span>
                                </span>
                            </Link>

                            <Button
                                size="icon"
                                variant="dangerGhost"
                                icon={Trash2}
                                aria-label={`Hapus notifikasi ${item.judul}`}
                                title="Hapus notifikasi"
                                onClick={() => hapus({ id: item.id_tugas })}
                                className="mt-3"
                            />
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
                    <div className="flex flex-wrap items-center justify-between gap-x-3 px-3 py-2">
                        <h2 className="font-semibold">Notifikasi</h2>

                        <div className="ml-auto flex">
                            <button
                                type="button"
                                onClick={() => tandai({ semua: true })}
                                disabled={belumDibaca === 0}
                                className="rounded-full px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-mint disabled:opacity-40 disabled:hover:bg-transparent"
                            >
                                Tandai semua dibaca
                            </button>
                            <button
                                type="button"
                                onClick={() => setKonfirmasi(true)}
                                disabled={daftar.length === 0}
                                className="rounded-full px-3 py-1.5 text-xs font-semibold text-status-terlambat hover:bg-coral-soft disabled:opacity-40 disabled:hover:bg-transparent"
                            >
                                Hapus semua
                            </button>
                        </div>
                    </div>

                    <hr className="mb-1 border-line" />

                    {renderIsi()}
                </div>
            )}

            <ConfirmDialog
                open={konfirmasi}
                title="Hapus semua notifikasi?"
                message="Tugasnya tetap ada. Notifikasi muncul lagi jika kondisinya naik, misalnya dari besok ke hari ini."
                confirmLabel="Hapus semua"
                onConfirm={() => {
                    setKonfirmasi(false);
                    hapus({ semua: true });
                }}
                onCancel={() => setKonfirmasi(false)}
            />
        </div>
    );
}
