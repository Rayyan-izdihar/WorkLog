"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ChartColumn,
    ChartPie,
    CircleCheck,
    Folder,
    FolderKanban,
    LayoutGrid,
    Lightbulb,
    TriangleAlert,
} from "lucide-react";
import { DonatStatus, GrafikBatang } from "@/components/dashboard/Grafik";
import useTersimpan from "@/hooks/useTersimpan";
import Kalender from "@/components/dashboard/Kalender";
import PanelDetail from "@/components/dashboard/PanelDetail";
import { DAFTAR_LEVEL, DAFTAR_PRIORITAS } from "@/lib/daftarPilihan";

// Warna sel peta beban: makin penting dan sulit, makin pekat.
const WARNA_PETA = ["bg-mist", "bg-brand-50", "bg-brand-100", "bg-coral-soft", "bg-coral", "bg-status-terlambat text-white"];
const BOBOT_PRIORITAS = { Tinggi: 3, Normal: 1, Rendah: 0 };
const BOBOT_LEVEL = { Mudah: 0, Sedang: 1, Sulit: 2 };

// Kelompok kartu dengan judul, supaya kegunaannya langsung terbaca.
function Bagian({ judul, keterangan, children }) {
    return (
        <section>
            <div className="mb-4 px-1">
                <h2 className="text-xl font-semibold">{judul}</h2>
                <p className="text-sm text-ink-soft">{keterangan}</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-6 lg:gap-6">{children}</div>
        </section>
    );
}

function JudulKartu({ ikon: Ikon, children }) {
    return (
        <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Ikon className="size-5 shrink-0" aria-hidden="true" />
            {children}
        </h3>
    );
}

// Kotak dashboard: judul, penjelasan singkat, isi, dan tombol rincian di bawah.
function Kotak({ ikon, judul, keterangan, aksi, onAksi, className = "bg-paper", children }) {
    return (
        <section className={`flex min-w-0 flex-col rounded-card p-5 shadow-card sm:p-6 ${className}`}>
            <JudulKartu ikon={ikon}>{judul}</JudulKartu>
            <p className="text-sm opacity-80">{keterangan}</p>
            {children}

            {aksi && (
                <button
                    type="button"
                    onClick={onAksi}
                    className="group mt-auto flex items-center gap-1.5 cursor-pointer self-start pt-4 text-sm font-semibold"
                >
                    {aksi}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </button>
            )}
        </section>
    );
}

export default function Dashboard({ data }) {
    const [folderDipilih, setFolderDipilih] = useTersimpan("filter-folder", "semua", {
        sesi: true,
        cekSah: (pilihan) => data.folder.some((item) => String(item.kunci) === pilihan),
    });
    const [panel, setPanel] = useState(null);
    const { belumSelesai, folder, mingguan } = data;

    // Yang paling lama terlambat di urutan pertama.
    const terlambat = belumSelesai
        .filter((tugas) => tugas.sisa_hari < 0)
        .sort((a, b) => a.sisa_hari - b.sisa_hari);
    const hariIni = belumSelesai.filter((tugas) => tugas.sisa_hari === 0);

    const antrean = belumSelesai.filter(
        (tugas) => folderDipilih === "semua" || String(tugas.kunciFolder) === folderDipilih
    );
    const [utama, ...berikutnya] = antrean;

    let judulFokus = "Tidak ada tugas terlambat";

    if (belumSelesai.length === 0) {
        judulFokus = "Semua tugas sudah selesai";
    } else if (terlambat.length > 0) {
        judulFokus = `${terlambat.length} tugas terlambat`;
    }

    // Pembanding memakai dua minggu penuh terakhir, karena minggu ini belum selesai.
    const pekanLalu = mingguan[6].jumlah;
    const selisih = pekanLalu - mingguan[5].jumlah;
    let perbandingan = "Sama dengan minggu sebelumnya.";

    if (selisih !== 0) {
        perbandingan = `${Math.abs(selisih)} lebih ${selisih > 0 ? "banyak" : "sedikit"} dari minggu sebelumnya.`;
    }

    const dataMinggu = mingguan.map((item, i) => ({
        label: item.label,
        jumlah: item.jumlah,
        fill: i === 7 ? "var(--color-sun)" : "var(--color-brand-600)",
    }));
    const kolomLevel = [...DAFTAR_LEVEL, null]; // null = tanpa level

    function bukaTerlambat() {
        setPanel({
            judul: "Tugas terlambat",
            ringkasan: `${terlambat.length} tugas sudah melewati deadline.`,
            saran: terlambat.length
                ? "Kerjakan dari yang paling atas. Jika waktunya tidak cukup, ubah deadline-nya."
                : null,
            tugas: terlambat,
        });
    }

    function bukaMinggu(indeks) {
        const minggu = mingguan[indeks];

        setPanel({
            judul: `Minggu ${minggu.label}`,
            ringkasan: `${minggu.jumlah} tugas diselesaikan.`,
            saran: null,
            tugas: minggu.tugas,
        });
    }

    function bukaSel(prioritas, level, daftar) {
        setPanel({
            judul: `Prioritas ${prioritas} · ${level ?? "Tanpa level"}`,
            ringkasan: `${daftar.length} tugas belum selesai.`,
            saran: level === "Sulit" ? "Bagi menjadi beberapa langkah dan mulai lebih awal." : null,
            tugas: daftar,
        });
    }

    return (
        <div className="space-y-10 pb-4">
            <Bagian judul="Kerjakan sekarang" keterangan="Tugas yang sebaiknya didahulukan.">
                <section className="flex min-w-0 flex-col rounded-card bg-brand-900 p-5 text-white shadow-card sm:p-7 lg:col-span-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="flex items-center gap-2 text-md font-medium text-brand-200">
                            <Lightbulb className="size-4" aria-hidden="true" />
                            Saran pengerjaan
                        </p>

                        <label className="flex max-w-full items-center gap-2 rounded-full bg-sun-soft py-1.5 pr-2 pl-4 text-sm font-semibold text-brand-900">
                            <Folder className="size-4 shrink-0" />
                            <select
                                value={folderDipilih}
                                onChange={(e) => setFolderDipilih(e.target.value)}
                                aria-label="Pilih folder"
                                className="min-w-0 cursor-pointer bg-sun-soft py-0.5 font-semibold focus:outline-none focus:ring-0"
                            >
                                <option value="semua">Semua folder</option>
                                {folder.map((item) => (
                                    <option key={item.kunci} value={String(item.kunci)}>
                                        {item.nama}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <h3 className="mt-3 text-2xl font-semibold sm:text-3xl">{judulFokus}</h3>
                    {hariIni.length > 0 && <p className="text-brand-100">{hariIni.length} tugas berdeadline hari ini.</p>}

                    {utama ? (
                        <>
                            <p className="mt-5 mb-2 text-sm text-brand-100">Kerjakan ini dulu</p>

                            <Link
                                href={`/tugas/${utama.id_tugas}`}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper p-4 text-ink"
                            >
                                <span className="min-w-0 flex-1 basis-48">
                                    <span className="block truncate text-lg font-semibold">{utama.judul}</span>
                                    <span className="block truncate text-xs text-ink-soft">{utama.letak}</span>
                                    <span className="mt-1 block text-xs font-semibold text-status-terlambat">{utama.alasan}</span>
                                </span>
                                <span className="rounded-full bg-sun px-4 py-2 text-sm font-semibold">Kerjakan</span>
                            </Link>

                            <ol className="mt-3 space-y-1">
                                {berikutnya.slice(0, 4).map((tugas, indeks) => (
                                    <li key={tugas.id_tugas}>
                                        <Link
                                            href={`/tugas/${tugas.id_tugas}`}
                                            className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm hover:bg-white/10"
                                        >
                                            <span className="w-4 font-semibold text-brand-200">{indeks + 2}</span>
                                            <span className="min-w-0 flex-1 truncate">{tugas.judul}</span>
                                            <span className="hidden shrink-0 text-xs text-brand-100 sm:block">{tugas.alasan}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ol>
                        </>
                    ) : (
                        <p className="flex flex-1 items-center justify-center py-6 text-center text-brand-100 font-medium">Tidak ada tugas tersisa di folder ini.</p>
                    )}
                </section>

                <Kotak
                    ikon={TriangleAlert}
                    judul="Terlambat"
                    keterangan="Belum selesai dan sudah lewat deadline."
                    aksi="Lihat daftarnya"
                    onAksi={bukaTerlambat}
                    className="bg-coral-soft lg:col-span-2"
                >
                    <div className="mt-4 flex flex-wrap items-end justify-between gap-2">
                        <p className="text-6xl leading-none font-bold text-status-terlambat">{terlambat.length}</p>
                        {terlambat.length > 0 && <p className="text-sm">Paling lama {-terlambat[0].sisa_hari} hari</p>}
                    </div>

                    {terlambat.length > 0 ? (
                        <ul className="mt-5 space-y-3">
                            {terlambat.slice(0, 3).map((tugas) => (
                                <li key={tugas.id_tugas}>
                                    <Link
                                        href={`/tugas/${tugas.id_tugas}`}
                                        className="flex items-center gap-3 rounded-2xl bg-paper p-3 hover:bg-mist"
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold">{tugas.judul}</span>
                                            <span className="block truncate text-xs text-ink-soft">{tugas.letak}</span>
                                        </span>
                                        <span className="shrink-0 text-xs font-semibold text-status-terlambat">
                                            {-tugas.sisa_hari} hari
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="m-auto flex flex-col items-center gap-2 py-6 text-center text-sm font-medium">
                            <CircleCheck className="size-10 text-brand-600" aria-hidden="true" />
                            Tidak ada tugas yang terlambat.
                        </p>
                    )}
                </Kotak>
            </Bagian>

            <Bagian judul="Jadwal deadline" keterangan="Lihat kapan setiap tugas jatuh tempo.">
                <Kalender tugas={data.kalender} hariIni={data.hariIni} />
            </Bagian>

            <Bagian judul="Sisa dan kemajuan" keterangan="Yang masih harus dikerjakan dan yang sudah selesai.">
                <section className="flex min-w-0 flex-col items-center justify-center rounded-card bg-sun p-6 text-center text-brand-900 shadow-card lg:col-span-2">
                    <JudulKartu ikon={ChartPie}>Progres semua tugas</JudulKartu>
                    <DonatStatus data={data.status} persenSelesai={data.persenSelesai} />

                    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
                        {data.status.map((item) => (
                            <li key={item.nama} className="flex items-center gap-1.5">
                                <span
                                    className={`size-2.5 rounded-full ${
                                        { Belum: "bg-status-belum", Proses: "bg-coral", Selesai: "bg-brand-900" }[item.nama]
                                    }`}
                                />
                                {item.nama} <b>{item.jumlah}</b>
                            </li>
                        ))}
                    </ul>

                    {data.persenTepatWaktu !== null && (
                        <p className="mt-3 text-sm">{data.persenTepatWaktu}% tugas selesai tepat waktu</p>
                    )}
                </section>

                <section className="flex min-w-0 flex-col rounded-card bg-paper p-4 shadow-card sm:p-6 lg:col-span-4">
                    <JudulKartu ikon={LayoutGrid}>Sisa tugas menurut prioritas dan level</JudulKartu>
                    <p className="text-sm text-ink-soft">Baris: prioritas. Kolom: level. Klik angka untuk melihat tugasnya.</p>

                    <div className="mt-4 grid flex-1 grid-rows-[auto_repeat(3,minmax(3.5rem,1fr))] grid-cols-[4.5rem_repeat(4,minmax(0,1fr))] gap-1.5 text-center text-sm">
                        <span />
                        {kolomLevel.map((level) => (
                            <span key={level ?? "tanpa"} className="text-xs text-ink-soft">
                                {level ?? "Tanpa"}
                            </span>
                        ))}

                        {DAFTAR_PRIORITAS.map((prioritas) => (
                            <div key={prioritas} className="contents">
                                <span className="self-center text-left text-xs text-ink-soft">{prioritas}</span>

                                {kolomLevel.map((level) => {
                                    const daftar = belumSelesai.filter(
                                        (tugas) => tugas.prioritas === prioritas && (tugas.level ?? null) === level
                                    );
                                    const bobot = BOBOT_PRIORITAS[prioritas] + (BOBOT_LEVEL[level] ?? 0);

                                    return (
                                        <button
                                            key={level ?? "tanpa"}
                                            type="button"
                                            disabled={daftar.length === 0}
                                            onClick={() => bukaSel(prioritas, level, daftar)}
                                            aria-label={`Prioritas ${prioritas}, ${level ?? "tanpa level"}: ${daftar.length} tugas`}
                                            className={`rounded-xl font-semibold hover:ring-2 hover:ring-brand-500 disabled:bg-mist disabled:text-ink-soft/50 disabled:ring-0 ${
                                                daftar.length ? WARNA_PETA[bobot] : ""
                                            }`}
                                        >
                                            {daftar.length}
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </section>

                <Kotak
                    ikon={ChartColumn}
                    judul="Tugas selesai per minggu"
                    keterangan={`Minggu lalu ${pekanLalu} tugas. ${perbandingan}`}
                    className="bg-paper lg:col-span-3"
                >
                    <div className="relative mt-3 min-h-48 flex-1">
                        <div className="absolute inset-0">
                            <GrafikBatang data={dataMinggu} warnaTeks="var(--color-ink-soft)" onPilih={bukaMinggu} />
                        </div>
                    </div>
                    <p className="mt-2 text-xs text-ink-soft">Kuning: minggu ini. Klik kolom untuk melihat tugasnya.</p>
                </Kotak>

                <section className="min-w-0 rounded-card bg-paper p-5 shadow-card sm:p-6 lg:col-span-3">
                    <JudulKartu ikon={FolderKanban}>Progres tiap folder</JudulKartu>
                    <p className="mt-1 text-sm text-ink-soft">Diurutkan dari persentase selesai terendah.</p>

                    <ul className={`mt-4 grid gap-y-3 gap-x-4 ${folder.length > 3 ? "sm:grid-cols-2" : ""}`}>
                        {folder.map((item) => (
                            <li key={item.kunci}>
                                <Link
                                    href={item.kunci ? `/kategori?folder=${item.kunci}` : "/kategori"}
                                    className="block h-full rounded-2xl bg-mist p-4 transition-colors hover:bg-mint"
                                >
                                    <span className="flex items-baseline justify-between gap-2">
                                        <span className="truncate font-semibold">{item.nama}</span>
                                        <span className="text-xl font-bold text-brand-600">{item.persen}%</span>
                                    </span>
                                    <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-paper">
                                        <span className="block h-full rounded-full bg-brand-600" style={{ width: `${item.persen}%` }} />
                                    </span>
                                    <span className="flex mt-2 block text-xs text-ink-soft justify-between">
                                        {item.selesai} dari {item.total} selesai
                                        {item.terlambat > 0 && (
                                            <span className="font-semibold text-status-terlambat">{item.terlambat} terlambat</span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </Bagian>

            <PanelDetail panel={panel} onClose={() => setPanel(null)} />
        </div>
    );
}