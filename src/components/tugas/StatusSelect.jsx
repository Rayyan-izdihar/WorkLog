"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STATUS_STYLES } from "@/components/StatusBadge";
import { useToast } from "@/components/layout/ToastProvider";
import { kirimJson } from "@/lib/kirimJson";

const DAFTAR_STATUS = ["Belum", "Proses", "Selesai"];

// Pilihan status yang langsung tersimpan saat diganti (ubah status cepat).
// Dipakai di tabel daftar tugas dan di halaman detail tugas.
export default function StatusSelect({ idTugas, status, className = "" }) {
    const router = useRouter();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);

    async function handleChange(e) {
        setLoading(true);

        const { ok, data } = await kirimJson(`/api/tugas/${idTugas}/status`, "PATCH", { status: e.target.value });
        setLoading(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        showToast(data.pesan);
        router.refresh();
    }

    return (
        <select
            value={status}
            onChange={handleChange}
            disabled={loading}
            aria-label="Ubah status tugas"
            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold focus:outline-none disabled:opacity-60 ${STATUS_STYLES[status].className} ${className}`}
        >
            {DAFTAR_STATUS.map((item) => (
                <option key={item} value={item}>
                    {item}
                </option>
            ))}
        </select>
    );
}