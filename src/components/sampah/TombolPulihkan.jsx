"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import Button from "@/components/Button";
import { useToast } from "@/components/layout/ToastProvider";
import { kirimJson } from "@/lib/kirimJson";

// Tombol "Pulihkan" untuk satu kategori atau tugas di sampah.
// jenis: "kategori" atau "tugas". tujuan (opsional): halaman yang dibuka setelah berhasil;
// kalau kosong, halaman cukup dimuat ulang supaya item itu hilang dari daftar sampah.
export default function TombolPulihkan({ jenis, id, tujuan, label = "Pulihkan", size = "sm" }) {
    const router = useRouter();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);

    async function handlePulihkan() {
        setLoading(true);

        const { ok, data } = await kirimJson("/api/sampah/restore", "POST", { jenis, id });
        setLoading(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        showToast(data.pesan);

        if (tujuan) {
            router.push(tujuan);
        } else {
            router.refresh();
        }
    }

    return (
        <Button variant="secondary" size={size} icon={RotateCcw} loading={loading} onClick={handlePulihkan}>
            {label}
        </Button>
    );
}