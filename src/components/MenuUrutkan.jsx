"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown } from "lucide-react";
import useClickOutside from "@/hooks/useClickOutside";

const PILIHAN_ARAH = [
    { arah: "asc", label: "Menaik" },
    { arah: "desc", label: "Menurun" },
];

// Satu pilihan di dalam menu. Pilihan yang aktif diberi titik di kirinya.
function PilihanMenu({ aktif, onClick, children }) {
    return (
        <button
            type="button"
            role="menuitemradio"
            aria-checked={aktif}
            onClick={onClick}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-mint"
        >
            <span className={`size-1.5 shrink-0 rounded-full ${aktif ? "bg-brand-600" : "bg-transparent"}`} />
            {children}
        </button>
    );
}

// Tombol "Urutkan" dengan menu: pilihan kolom di atas, arah (menaik/menurun) di bawah garis pemisah.
// pilihan: [{ kunci, label }]. urutan: { kunci, arah }. onUbah(urutanBaru): dipanggil saat salah satunya dipilih.
export default function MenuUrutkan({ pilihan, urutan, onUbah }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    // Menu ditutup saat klik di luar menu atau menekan tombol Escape.
    useClickOutside(menuRef, () => setOpen(false), open);

    const pilihanAktif = pilihan.find((item) => item.kunci === urutan.kunci) ?? pilihan[0];
    const IkonArah = urutan.arah === "asc" ? ArrowUp : ArrowDown;

    function handlePilih(urutanBaru) {
        setOpen(false);
        onUbah(urutanBaru);
    }

    return (
        <div ref={menuRef} className={`relative ${open ? "z-30" : "z-10"}`}>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-haspopup="menu"
                aria-expanded={open}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-mint"
            >
                <span className="text-ink-soft">Urutkan:</span>
                {pilihanAktif.label}
                <IkonArah className="size-4 text-brand-600" />
                <ChevronDown className="size-4 text-ink-soft" />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 top-full z-20 mt-2 w-56 rounded-2xl bg-paper p-2 shadow-card ring-1 ring-line"
                >
                    {pilihan.map((item) => (
                        <PilihanMenu
                            key={item.kunci}
                            aktif={item.kunci === urutan.kunci}
                            onClick={() => handlePilih({ ...urutan, kunci: item.kunci })}
                        >
                            {item.label}
                        </PilihanMenu>
                    ))}

                    <hr className="my-2 border-line" />

                    {PILIHAN_ARAH.map((item) => (
                        <PilihanMenu
                            key={item.arah}
                            aktif={item.arah === urutan.arah}
                            onClick={() => handlePilih({ ...urutan, arah: item.arah })}
                        >
                            {item.label}
                        </PilihanMenu>
                    ))}
                </div>
            )}
        </div>
    );
}
