"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FolderKanban, LayoutDashboard, MessageSquareText, Trash2, LogOut } from "lucide-react";

// Menu sidebar untuk area user.
// match: daftar awalan alamat yang membuat menu ini tampil aktif.
// Contoh: halaman /tugas/5 (detail tugas) tetap menyalakan menu Kategori.
const USER_NAV = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, match: ["/dashboard"] },
    { href: "/kategori", label: "Kategori", icon: FolderKanban, match: ["/kategori", "/tugas"] },
    { href: "/sampah", label: "Sampah", icon: Trash2, match: ["/sampah"] },
    { href: "/saran", label: "Saran", icon: MessageSquareText, match: ["/saran"] },
];

function isActivePath(pathname, paths) {
    return paths.some((path) => pathname === path || pathname.startsWith(path + "/"));
}



export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();

    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    }


    return (
        <>
            <aside className="sticky top-4 z-30 hidden h-[calc(100vh-2rem)] w-20 shrink-0 flex-col items-center gap-8 self-start rounded-card bg-paper py-6 shadow-card md:flex">
                <Link href="/dashboard" aria-label="WorkLog">
                    <Image src="/worklog-mark.svg" alt="WorkLog" width={44} height={44} priority />
                </Link>

                <nav className="flex h-full flex-col gap-3">
                    {USER_NAV.map((item) => {
                        const active = isActivePath(pathname, item.match);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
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

                    <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="mt-auto cursor-pointer group relative grid size-12 place-items-center rounded-2xl transition-colors text-status-terlambat hover:bg-coral-soft"
                    >
                        <LogOut className="size-5" />
                        <span className="pointer-events-none absolute left-full ml-3 rounded-lg bg-brand-900 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                            Keluar
                        </span>
                    </button>
                </nav>
            </aside>

            <nav className="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-full bg-paper p-2 shadow-card md:hidden">
                {USER_NAV.map((item) => {
                    const active = isActivePath(pathname, item.match);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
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