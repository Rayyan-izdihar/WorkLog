"use client";

import { useEffect, useRef, useState } from "react";
import { Folder, Inbox, LayoutGrid, Pin, Plus, Search } from "lucide-react";
import { bandingkanTeks } from "@/lib/urutan";

// Satu baris di panel: ikon, nama, lencana merah (jumlah tugas terlambat), dan jumlah kategori.
function BarisFolder({ ikon: Ikon, label, jumlah, terlambat = 0, aktif, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-current={aktif ? "true" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                aktif ? "bg-brand-50 font-semibold text-brand-700" : "text-ink hover:bg-mint"
            }`}
        >
            <Ikon className="size-[1.125rem] shrink-0" />

            <span className="min-w-0 flex-1 truncate" title={label}>
                {label}
            </span>

            <div className="space-x-2">
                {terlambat > 0 && (
                    <span
                        title={`${terlambat} tugas terlambat`}
                        className="rounded-full bg-coral-soft px-2 py-0.5 text-xs font-semibold text-status-terlambat"
                    >
                        {terlambat}
                    </span>
                )}

                <span className="min-w-5 text-right text-xs text-ink-soft">{jumlah}</span>
            </div>
        </button>
    );
}

function JudulBagian({ ikon: Ikon, children }) {
    return (
        <p className="mt-5 mb-1.5 flex items-center gap-1.5 px-3 text-xs font-semibold tracking-wide text-ink-soft uppercase">
            {Ikon && <Ikon className="size-3.5" />}
            {children}
        </p>
    );
}

// Panel folder di sisi kiri halaman Kategori.
// daftarFolder: [{ id_folder, nama, disematkan, jumlahKategori, terlambat }].
// terpilih: "semua", "tanpa", atau id folder (teks).
export default function PanelFolder({ daftarFolder, jumlahSemua, jumlahTanpaFolder, terpilih, onPilih, onFolderBaru }) {
    const [cari, setCari] = useState("");
    const inputRef = useRef(null);

    // Ctrl+K (atau Cmd+K di Mac) memindahkan kursor ke kolom cari folder.
    useEffect(() => {
        function handleKeyDown(e) {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                inputRef.current?.focus();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    // Pencarian hanya menyaring daftar folder. "Semua kategori" dan "Tanpa folder" tetap tampil.
    const kataKunci = cari.trim().toLowerCase();
    const folderCocok = daftarFolder
        .filter((folder) => folder.nama.toLowerCase().includes(kataKunci))
        .sort((a, b) => bandingkanTeks(a.nama, b.nama));

    // Folder yang disematkan hanya tampil di bagian DISEMATKAN, tidak lagi di SEMUA FOLDER.
    const folderSemat = folderCocok.filter((folder) => folder.disematkan);
    const folderBiasa = folderCocok.filter((folder) => !folder.disematkan);

    function renderFolder(folder) {
        return (
            <BarisFolder
                key={folder.id_folder}
                ikon={Folder}
                label={folder.nama}
                jumlah={folder.jumlahKategori}
                terlambat={folder.terlambat}
                aktif={terpilih === String(folder.id_folder)}
                onClick={() => onPilih(String(folder.id_folder))}
            />
        );
    }

    return (
        <aside className="flex flex-col rounded-card bg-paper p-4 shadow-card lg:sticky lg:top-[6.5rem] lg:max-h-[calc(100vh-7.5rem)] lg:self-start">
            <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />

                <input
                    ref={inputRef}
                    type="text"
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    placeholder="Cari folder..."
                    aria-label="Cari folder"
                    className="w-full rounded-control bg-mist py-2.5 pr-16 pl-10 text-sm placeholder:text-ink-soft/70 focus:bg-paper focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                />

                <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-line bg-paper px-1.5 py-0.5 text-[0.65rem] font-medium text-ink-soft">
                    Ctrl K
                </kbd>
            </div>

            <div className="mt-3 max-h-[26rem] min-h-0 overflow-y-auto lg:max-h-none lg:flex-1">
                <BarisFolder
                    ikon={LayoutGrid}
                    label="Semua kategori"
                    jumlah={jumlahSemua}
                    aktif={terpilih === "semua"}
                    onClick={() => onPilih("semua")}
                />

                {folderSemat.length > 0 && (
                    <>
                        <JudulBagian ikon={Pin}>Disematkan</JudulBagian>
                        {folderSemat.map(renderFolder)}
                    </>
                )}

                {daftarFolder.length > 0 && (
                    <>
                        <JudulBagian>Semua folder · {folderBiasa.length}</JudulBagian>
                        {folderBiasa.map(renderFolder)}
                    </>
                )}

                {kataKunci && folderCocok.length === 0 && (
                    <p className="px-3 py-4 text-center text-sm text-ink-soft">Folder tidak ditemukan</p>
                )}
            </div>

            <div className="mt-3 space-y-1 border-t border-line pt-3">
                <BarisFolder
                    ikon={Inbox}
                    label="Tanpa folder"
                    jumlah={jumlahTanpaFolder}
                    aktif={terpilih === "tanpa"}
                    onClick={() => onPilih("tanpa")}
                />

                <button
                    type="button"
                    onClick={onFolderBaru}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-mint"
                >
                    <Plus className="size-[1.125rem]" />
                    Folder baru
                </button>
            </div>
        </aside>
    );
}
