"use client";

import { useRouter } from "next/navigation";

export default function TombolKeluar() {
    const router = useRouter();

    async function keluar() {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    }

    return (
        <button
            type="button"
            onClick={keluar}
            className="rounded-control bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
            Keluar
        </button>
    );
}