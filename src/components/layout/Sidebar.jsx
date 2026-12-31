"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import useHalamanTerakhir from "@/hooks/useHalamanTerakhir";
import { FolderKanban, LayoutDashboard, MessageSquareText, Trash2, Users } from "lucide-react";

// Menu sidebar untuk area user.
// match: daftar awalan alamat yang membuat menu ini tampil aktif.
// Contoh: halaman /tugas/5 (detail tugas) tetap menyalakan menu Kategori.
const USER_NAV = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, match: ["/dashboard"] },
    { href: "/kategori", label: "Kategori", icon: FolderKanban, match: ["/kategori", "/tugas"] },
    { href: "/sampah", label: "Sampah", icon: Trash2, match: ["/sampah"] },
    { href: "/saran", label: "Saran", icon: MessageSquareText, match: ["/saran"] },
];

// exact: aktif hanya di alamat yang sama persis.
const ADMIN_NAV = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, match: ["/admin"], exact: true },
    { href: "/admin/pengguna", label: "Pengguna", icon: Users, match: ["/admin/pengguna"] },
    { href: "/admin/saran", label: "Saran", icon: MessageSquareText, match: ["/admin/saran"] },
];

function isActivePath(pathname, item) {
    return item.match.some((path) => pathname === path || (!item.exact && pathname.startsWith(path + "/")));
}



export default function Sidebar({ area = "user" }) {
    const daftarMenu = area === "admin" ? ADMIN_NAV : USER_NAV;
    const pathname = usePathname();
    const menuAktif = daftarMenu.find((item) => isActivePath(pathname, item));
    const halamanTerakhir = useHalamanTerakhir(menuAktif?.href);

    // Menu aktif ke halaman utamanya, menu lain ke halaman terakhir yang dibuka di menu itu.
    const tujuan = (item, active) => (active ? item.href : (halamanTerakhir[item.href] ?? item.href));

    return (
        <>
            <aside className="sticky top-4 z-30 hidden h-[calc(100vh-2rem)] w-20 shrink-0 flex-col items-center gap-8 self-start rounded-card bg-paper py-6 shadow-card md:flex">
                <Link href={daftarMenu[0].href} aria-label="WorkLog">
                    <Image src="/worklog-mark.svg" alt="WorkLog" width={44} height={44} priority />
                </Link>

                <nav className="flex flex-1 flex-col gap-3">
                    {daftarMenu.map((item) => {
                        const active = isActivePath(pathname, item);

                        return (
                            <Link
                                key={item.href}
                                href={tujuan(item, active)}
                                aria-label={item.label}
                                aria-current={active ? "page" : undefined}
                                className={`group relative grid size-12 place-items-center rounded-2xl transition-colors ${
                                    active
                                        ? "bg-brand-600 text-white"
                                        : "text-ink-soft hover:bg-mint hover:text-brand-600"
                                }`}
                            >
                                <item.icon className="size-5" />

                                <span className="pointer-events-none absolute left-full ml-3 rounded-lg bg-brand-900 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            <nav className="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-full bg-paper p-2 shadow-card md:hidden">
                {daftarMenu.map((item) => {
                    const active = isActivePath(pathname, item);

                    return (
                        <Link
                            key={item.href}
                            href={tujuan(item, active)}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-w-16 flex-col items-center gap-0.5 rounded-full px-3 py-2 text-xs font-medium ${
                                active ? "bg-brand-600 text-white" : "text-ink-soft"
                            }`}
                        >
                            <item.icon className="size-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </>
    );
}
