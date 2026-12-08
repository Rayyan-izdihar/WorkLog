"use client";

import { useEffect, useRef, useState } from "react";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";

// Tombol titik tiga di kanan atas kartu kategori.
// Saat ditekan muncul menu kecil berisi Edit dan Hapus.
// Menu ditutup saat klik di luar, menekan Escape, atau setelah memilih salah satu aksi.
export default function MenuKategori({ namaKategori, onEdit, onHapus }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpen(false);
            }
        }

        function handleEscape(e) {
            if (e.key === "Escape") {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    function pilih(aksi) {
        setOpen(false);
        aksi();
    }

    return (
        <div ref={menuRef} className="relative z-10 shrink-0">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-label={`Menu kategori ${namaKategori}`}
                aria-expanded={open}
                aria-haspopup="menu"
                className="grid size-10 cursor-pointer place-items-center rounded-full text-ink-soft transition-colors hover:bg-mint hover:text-brand-600"
            >
                <EllipsisVertical className="size-5" />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute top-full right-0 z-20 mt-1 w-40 rounded-2xl bg-paper p-2 shadow-card ring-1 ring-line"
                >
                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => pilih(onEdit)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-mint"
                    >
                        <Pencil className="size-4 text-ink-soft" />
                        Edit
                    </button>

                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => pilih(onHapus)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-status-terlambat hover:bg-coral-soft"
                    >
                        <Trash2 className="size-4" />
                        Hapus
                    </button>
                </div>
            )}
        </div>
    );
}