"use client";

import { X } from "lucide-react";

// Bilah aksi yang menempel di bawah layar saat ada item terpilih.
// teks: ringkasan pilihan. children: tombol aksi. onBatal: kosongkan pilihan.
export default function BarAksiMassal({ teks, onBatal, children }) {
    return (
        <div
            role="region"
            aria-label="Aksi untuk item terpilih"
            className="sticky bottom-24 z-30 flex flex-wrap items-center gap-3 rounded-card bg-paper px-5 py-3 shadow-card ring-1 ring-line md:bottom-4"
        >
            <p className="mr-auto text-sm font-semibold">{teks}</p>

            {children}

            <button
                type="button"
                onClick={onBatal}
                aria-label="Batalkan pilihan"
                className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-mint"
            >
                <X className="size-5" />
            </button>
        </div>
    );
}
