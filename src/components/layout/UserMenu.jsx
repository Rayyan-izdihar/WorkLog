"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";

export default function UserMenu({ name, email }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    const initial = name.trim().charAt(0).toUpperCase();

    // Menu ditutup saat klik di luar menu atau menekan tombol Escape.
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

    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    }

    return (
        <div ref={menuRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-haspopup="menu"
                className="flex items-center gap-3 rounded-full bg-mist py-1.5 pr-3 pl-1.5 hover:bg-mint"
            >
                <span className="grid size-9 place-items-center rounded-full bg-brand-600 font-semibold text-white">
                    {initial}
                </span>
                <span className="hidden max-w-40 truncate text-sm font-medium sm:block">{name}</span>
                <ChevronDown className={`size-4 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 mt-3 w-64 rounded-2xl bg-paper p-2 shadow-card ring-1 ring-line"
                >
                    <div className="px-3 py-2">
                        <p className="truncate font-medium">{name}</p>
                        <p className="truncate text-sm text-ink-soft">{email}</p>
                    </div>

                    <hr className="my-1 border-line" />

                    <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-status-terlambat hover:bg-coral-soft"
                    >
                        <LogOut className="size-4" />
                        Keluar
                    </button>
                </div>
            )}
        </div>
    );
}