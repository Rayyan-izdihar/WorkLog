"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import UserMenu from "@/components/layout/UserMenu";
import SearchBox from "@/components/layout/SearchBox";
import Notifikasi from "@/components/layout/Notifikasi";

// Judul yang tampil di header untuk tiap bagian halaman.
const PAGE_TITLES = [
    { path: "/dashboard", title: "Dashboard" },
    { path: "/kategori", title: "Kategori" },
    { path: "/tugas", title: "Detail Tugas" },
    { path: "/sampah", title: "Sampah" },
    { path: "/saran", title: "Kirim Saran" },
    { path: "/admin/pengguna", title: "Kelola Pengguna" },
    { path: "/admin/saran", title: "Saran dan Rekomendasi" },
    { path: "/admin", title: "Dashboard Admin" },
];

function getPageTitle(pathname) {
    const page = PAGE_TITLES.find((item) => pathname === item.path || pathname.startsWith(item.path + "/"));

    return page ? page.title : "WorkLog";
}

export default function Header({ name, email, area = "user" }) {
    const pathname = usePathname();

    return (
        <header className="sticky top-3 z-20 flex items-center gap-4 rounded-card bg-paper px-5 py-3 shadow-card md:top-4 md:px-7">
            <Image src="/worklog-mark.svg" alt="WorkLog" width={36} height={36} className="md:hidden" />

            <h1 className="font-heading text-xl font-semibold md:text-2xl">{getPageTitle(pathname)}</h1>

            <div className="ml-auto flex items-center gap-2 md:gap-4">
                {/* Pencarian dan notifikasi hanya untuk user. */}
                {area === "user" && (
                    <>
                        <SearchBox />
                        <Notifikasi />
                    </>
                )}
                <UserMenu name={name} email={email} />
            </div>
        </header>
    );
}
