"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Merge, RotateCcw } from "lucide-react";
import Button from "@/components/Button";
import { useToast } from "@/components/layout/ToastProvider";
import { kirimJson } from "@/lib/kirimJson";

// Tombol "Pulihkan" untuk satu kategori atau tugas di sampah.
// gabung: kategori ini akan digabung ke kategori aktif yang sama, jadi tombolnya "Gabungkan".
// bukaKategori: setelah berhasil, buka halaman kategori hasilnya. Jika tidak, halaman cukup dimuat ulang.
export default function TombolPulihkan({ jenis, id, gabung = false, bukaKategori = false, label, size = "sm" }) {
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

        if (bukaKategori && data.id_kategori) {
            router.push(`/kategori/${data.id_kategori}`);
        } else {
            router.refresh();
        }
    }

    return (
        <Button variant="secondary" size={size} icon={gabung ? Merge : RotateCcw} loading={loading} onClick={handlePulihkan}>
            {label ?? (gabung ? "Gabungkan" : "Pulihkan")}
        </Button>
    );
}
