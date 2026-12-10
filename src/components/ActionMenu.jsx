"use client";

import { useEffect, useRef, useState } from "react";
import { EllipsisVertical } from "lucide-react";
import useClickOutside from "@/hooks/useClickOutside";

// Tombol titik tiga yang membuka daftar aksi kecil, misalnya Edit dan Hapus.
// label: keterangan tombol untuk pembaca layar.
// items: [{ label, icon, onClick, danger }]. danger: true untuk aksi berbahaya (warna merah).
// Pembungkus diberi relative z-10 agar tetap bisa diklik di atas tautan yang menutupi kartu.
export default function ActionMenu({ label = "Menu aksi", items }) {
    const [open, setOpen] = useState(false);
    const [keAtas, setKeAtas] = useState(false);
    const menuRef = useRef(null);
    const tombolRef = useRef(null);

    // Menu ditutup saat klik di luar menu atau menekan tombol Escape.
    useClickOutside(menuRef, () => setOpen(false), open);

    function handleToggle() {
        if (!open && tombolRef.current) {
            // Perkiraan tinggi menu: tiap item 44px + padding. Dibuka ke atas bila ruang bawah tidak cukup.
            const tinggiMenu = items.length * 44 + 24;
            const ruangBawah = window.innerHeight - tombolRef.current.getBoundingClientRect().bottom;
            setKeAtas(ruangBawah < tinggiMenu);
        }

        setOpen(!open);
    }

    function handleItemClick(item) {
        setOpen(false);
        item.onClick();
    }

    return (
        <div ref={menuRef} className={`relative shrink-0 ${open ? "z-30" : "z-10"}`}>
            <button
                ref={tombolRef}
                type="button"
                onClick={handleToggle}
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={open}
                className="grid size-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-mint hover:text-brand-600"
            >
                <EllipsisVertical className="size-5" />
            </button>

            {open && (
                <div
                    role="menu"
                    className={`absolute right-0 z-20 w-40 rounded-2xl bg-paper p-2 shadow-card ring-1 ring-line ${
                        keAtas ? "bottom-full mb-1" : "top-full mt-1"
                    }`}
                >
                    {items.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.label}
                                type="button"
                                role="menuitem"
                                onClick={() => handleItemClick(item)}
                                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                                    item.danger ? "text-status-terlambat hover:bg-coral-soft" : "text-ink hover:bg-mint"
                                }`}
                            >
                                {Icon && <Icon className={`size-4 ${item.danger ? "" : "text-ink-soft"}`} />}
                                {item.label}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}