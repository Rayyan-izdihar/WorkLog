"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// Jendela pop-up memakai elemen <dialog> bawaan browser,
// sehingga tombol Escape, fokus keyboard, dan latar gelap sudah ditangani otomatis.
// Isi (children) hanya dibuat saat terbuka, jadi formulir di dalamnya selalu mulai dari awal.
export default function Modal({ open, onClose, title, children }) {
    const dialogRef = useRef(null);

    // Buka atau tutup dialog mengikuti prop open.
    useEffect(() => {
        const dialog = dialogRef.current;

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    // Klik di area gelap (di luar kotak putih) menutup dialog.
    function handleClick(e) {
        if (e.target === dialogRef.current) {
            onClose();
        }
    }

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            onClick={handleClick}
            className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-card bg-paper p-0 text-ink shadow-card backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
        >
            {open && (
                <div className="p-7">
                    <div className="mb-6 flex items-center justify-between gap-4">
                        <h2 className="text-xl font-semibold">{title}</h2>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup"
                            className="rounded-full p-1.5 text-ink-soft hover:bg-mint hover:text-brand-600"
                        >
                            <X className="size-5" />
                        </button>
                    </div>

                    {children}
                </div>
            )}
        </dialog>
    );
}