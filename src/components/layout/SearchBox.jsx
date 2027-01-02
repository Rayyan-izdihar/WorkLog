"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Folders, ListChecks, LoaderCircle, Search, X } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import useClickOutside from "@/hooks/useClickOutside";
import { lanjutkanNavigasi } from "@/hooks/usePenjagaPerubahan";
import { formatLetak } from "@/lib/format";

const HASIL_KOSONG = { folder: [], kategori: [], tugas: [] };

// Kolom pencarian global di header: folder, kategori, dan tugas.
// Hasil muncul setelah pengguna berhenti mengetik 300 ms (minimal 2 huruf). Ctrl+K memfokuskan kolom ini.
// Panah atas/bawah memilih hasil, Enter membukanya, Escape menutup.
export default function SearchBox() {
    const router = useRouter();
    const wadahRef = useRef(null);
    const inputRef = useRef(null);
    const daftarRef = useRef(null);

    const [kata, setKata] = useState("");
    const [hasil, setHasil] = useState(HASIL_KOSONG);
    const [memuat, setMemuat] = useState(false);
    const [error, setError] = useState(false);
    const [terbuka, setTerbuka] = useState(false);
    const [sorot, setSorot] = useState(0);
    const [mobileAktif, setMobileAktif] = useState(false);

    const kataBersih = kata.trim();
    const siapCari = kataBersih.length >= 2;

    // Cari ke server setelah 300 ms tanpa ketikan. Permintaan lama dibatalkan.
    useEffect(() => {
        if (!siapCari) {
            return;
        }

        const pengendali = new AbortController();

        const timer = setTimeout(async () => {
            setMemuat(true);

            try {
                const respons = await fetch(`/api/cari?q=${encodeURIComponent(kataBersih)}`, { signal: pengendali.signal });

                if (!respons.ok) {
                    throw new Error("gagal");
                }

                setHasil(await respons.json());
                setError(false);
            } catch (e) {
                if (e.name !== "AbortError") {
                    setError(true);
                }
            } finally {
                if (!pengendali.signal.aborted) {
                    setMemuat(false);
                }
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            pengendali.abort();
        };
    }, [kataBersih, siapCari]);

    function bukaDanFokus() {
        setMobileAktif(true);
        setTerbuka(true);
        setTimeout(() => inputRef.current?.focus(), 0);
    }

    // Ctrl+K (atau Cmd+K di Mac) membuka dan memfokuskan kolom pencarian.
    useEffect(() => {
        function handleKeyDown(e) {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                bukaDanFokus();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    function tutup() {
        setTerbuka(false);
        setMobileAktif(false);
    }

    useClickOutside(wadahRef, tutup, terbuka || mobileAktif);

    // Daftar datar semua hasil (folder, kategori, tugas) untuk navigasi dengan keyboard.
    const daftar = [
        ...hasil.folder.map((item) => ({
            jenis: "folder",
            kunci: `folder-${item.id_folder}`,
            judul: item.nama,
            letak: null,
            href: `/kategori?folder=${item.id_folder}`,
        })),
        ...hasil.kategori.map((item) => ({
            jenis: "kategori",
            kunci: `kategori-${item.id_kategori}`,
            judul: item.nama,
            letak: item.nama_folder,
            warna: item.warna,
            href: `/kategori/${item.id_kategori}`,
        })),
        ...hasil.tugas.map((item) => ({
            jenis: "tugas",
            kunci: `tugas-${item.id_tugas}`,
            judul: item.judul,
            letak: formatLetak(item.nama_folder, item.nama_kategori),
            status: item.status,
            href: `/tugas/${item.id_tugas}`,
        })),
    ];

    const indeksSorot = Math.min(sorot, daftar.length - 1);

    function buka(item) {
        lanjutkanNavigasi(() => router.push(item.href));
        setKata("");
        setHasil(HASIL_KOSONG);
        tutup();
    }

    // Menyorot hasil lewat keyboard, lalu menggulung daftar agar sorotan tetap terlihat.
    function pilih(indeks) {
        setSorot(indeks);

        if (indeks === 0) {
            daftarRef.current?.scrollTo({ top: 0 }); // judul kelompok pertama ikut terlihat
        } else {
            daftarRef.current?.querySelector(`[data-indeks="${indeks}"]`)?.scrollIntoView({ block: "nearest" });
        }
    }

    function handleKeyDown(e) {
        if ((e.key === "ArrowDown" || e.key === "PageDown") && daftar.length > 0) {
            e.preventDefault();
            pilih((indeksSorot + 1) % daftar.length);
        } else if ((e.key === "ArrowUp" || e.key === "PageUp") && daftar.length > 0) {
            e.preventDefault();
            pilih((indeksSorot - 1 + daftar.length) % daftar.length);
        } else if (e.key === "Enter" && siapCari && daftar[indeksSorot]) {
            e.preventDefault();
            buka(daftar[indeksSorot]);
        }
    }

    function renderKelompok(judul, jenis) {
        const isi = daftar.filter((item) => item.jenis === jenis);

        if (isi.length === 0) {
            return null;
        }

        return (
            <div>
                <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-ink-soft uppercase">{judul}</p>

                {isi.map((item) => {
                    const indeks = daftar.indexOf(item);

                    return (
                        <button
                            key={item.kunci}
                            type="button"
                            data-indeks={indeks}
                            onClick={() => buka(item)}
                            onMouseMove={() => setSorot(indeks)}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                                indeks === indeksSorot ? "bg-mint" : ""
                            }`}
                        >
                            {item.jenis === "folder" && <Folders className="size-[1.125rem] shrink-0 text-brand-600" />}
                            {item.jenis === "kategori" && (
                                <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: item.warna }} />
                            )}
                            {item.jenis === "tugas" && <ListChecks className="size-[1.125rem] shrink-0 text-ink-soft" />}

                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">{item.judul}</span>

                                {item.letak && <span className="block truncate text-xs text-ink-soft">{item.letak}</span>}
                            </span>

                            {item.status && <StatusBadge status={item.status} />}
                        </button>
                    );
                })}
            </div>
        );
    }

    function renderIsiDropdown() {
        if (!siapCari) {
            return <p className="px-3 py-4 text-center text-sm text-ink-soft">Ketik minimal 2 huruf</p>;
        }

        if (error) {
            return <p className="px-3 py-4 text-center text-sm text-status-terlambat">Pencarian gagal. Coba lagi.</p>;
        }

        if (daftar.length === 0) {
            return (
                <p className="px-3 py-4 text-center text-sm text-ink-soft">
                    {memuat ? "Mencari..." : `Tidak ada hasil untuk "${kataBersih}"`}
                </p>
            );
        }

        return (
            <>
                {renderKelompok("Folder", "folder")}
                {renderKelompok("Kategori", "kategori")}
                {renderKelompok("Tugas", "tugas")}
            </>
        );
    }

    return (
        <>
            <button
                type="button"
                onClick={bukaDanFokus}
                aria-label="Cari"
                className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-mint md:hidden"
            >
                <Search className="size-5" />
            </button>

            <div
                ref={wadahRef}
                className={`${
                    mobileAktif ? "fixed inset-x-3 top-3 z-50" : "hidden"
                } md:relative md:inset-auto md:top-auto md:z-auto md:block md:w-56 lg:w-96`}
            >
                <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 text-ink-soft" />

                    <input
                        ref={inputRef}
                        type="text"
                        value={kata}
                        onChange={(e) => {
                            setKata(e.target.value);
                            setSorot(0);
                            daftarRef.current?.scrollTo({ top: 0 });
                            setTerbuka(true);
                        }}
                        onFocus={() => setTerbuka(true)}
                        onKeyDown={handleKeyDown}
                        placeholder="Cari folder, kategori, tugas..."
                        aria-label="Cari folder, kategori, atau tugas"
                        autoComplete="off"
                        className="w-full rounded-full bg-mist py-2.5 pr-20 pl-11 text-sm placeholder:text-ink-soft/70 focus:bg-paper focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                    />

                    <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2">
                        {siapCari && memuat && <LoaderCircle className="size-4 animate-spin text-ink-soft" />}

                        {kata ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setKata("");
                                    inputRef.current?.focus();
                                }}
                                aria-label="Hapus kata kunci"
                                className="rounded-full p-1 text-ink-soft hover:bg-mint"
                            >
                                <X className="size-4" />
                            </button>
                        ) : (
                            <kbd className="pointer-events-none hidden rounded-md border border-line bg-paper px-1.5 py-0.5 text-[0.65rem] font-medium text-ink-soft md:block">
                                Ctrl K
                            </kbd>
                        )}
                    </div>
                </div>

                {terbuka && kata !== "" && (
                    <div
                        ref={daftarRef}
                        className="absolute top-full right-0 left-0 z-40 mt-2 max-h-[55vh] overflow-y-auto rounded-2xl bg-paper p-2 shadow-card ring-1 ring-line"
                    >
                        {renderIsiDropdown()}
                    </div>
                )}
            </div>
        </>
    );
}
