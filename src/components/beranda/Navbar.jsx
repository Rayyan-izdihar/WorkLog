"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Button from "@/components/Button";

const MENU = [
    ["#tentang", "Tentang"],
    ["#fitur", "Fitur"],
    ["#urutan", "Cara kerja"],
    ["#tanya-jawab", "Tanya jawab"],
    ["#kontak", "Kontak"],
];

// dashboard: alamat dashboard jika sudah login, null jika belum.
export default function Navbar({ dashboard }) {
    const [buka, setBuka] = useState(false);

    const tautan = MENU.map(([href, label]) => (
        <a key={href} href={href} onClick={() => setBuka(false)} className="rounded-control px-3 py-2 text-sm font-semibold text-ink hover:bg-mint">
            {label}
        </a>
    ));

    return (
        <header className="sticky top-3 z-30 h-0 px-3 sm:px-6">
            <div className="mx-auto max-w-6xl rounded-3xl border border-line bg-paper/90 shadow-lg backdrop-blur-md">
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <Link href="/" className="flex items-center gap-2 font-heading text-xl font-bold text-brand-900">
                        <Image src="/worklog-mark.svg" alt="" width={36} height={36} priority />
                        WorkLog
                    </Link>

                    <nav className="hidden gap-1 lg:flex" aria-label="Menu beranda">
                        {tautan}
                    </nav>

                    <div className="flex items-center gap-2">
                        {dashboard ? (
                            <Button href={dashboard} size="sm">Buka dashboard</Button>
                        ) : (
                            <>
                                <Button href="/login" variant="outline" size="sm">Masuk</Button>
                                <Button href="/register" size="sm" className="max-sm:hidden">Daftar</Button>
                            </>
                        )}
                        <button
                            type="button"
                            onClick={() => setBuka(!buka)}
                            aria-expanded={buka}
                            aria-label={buka ? "Tutup menu" : "Buka menu"}
                            className="grid size-10 cursor-pointer place-items-center rounded-control hover:bg-mint lg:hidden"
                        >
                            {buka ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>
                </div>

                {buka && (
                    <nav className="flex flex-col border-t border-line px-4 py-2 lg:hidden" aria-label="Menu beranda">
                        {tautan}
                        {!dashboard && <Button href="/register" size="sm" className="my-2 sm:hidden">Daftar</Button>}
                    </nav>
                )}
            </div>
        </header>
    );
}