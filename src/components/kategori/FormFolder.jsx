"use client";

import { useState } from "react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";
import { kirimJson } from "@/lib/kirimJson";

// Formulir folder baru dan ubah nama folder.
// folder: data folder saat ubah nama, atau null saat folder baru.
// onSaved(pesan, idFolder): dipanggil setelah berhasil. idFolder hanya terisi saat folder baru.
export default function FormFolder({ folder, onSaved, onCancel }) {
    const isEdit = Boolean(folder);

    const [nama, setNama] = useState(folder?.nama ?? "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const url = isEdit ? `/api/folder/${folder.id_folder}` : "/api/folder";
        const { ok, data } = await kirimJson(url, isEdit ? "PATCH" : "POST", { nama });
        setLoading(false);

        if (!ok) {
            setError(data.pesan);
            return;
        }

        onSaved(data.pesan, data.id_folder);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <KotakPesan jenis="galat" teks={error} />

            <KolomIsian
                label="Nama folder"
                nama="nama_folder"
                nilai={nama}
                saatBerubah={setNama}
                placeholder="Contoh: Kuliah"
                maxLength={50}
                autoFocus
            />

            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={onCancel} disabled={loading}>
                    Batal
                </Button>
                <Button type="submit" loading={loading}>
                    {isEdit ? "Simpan nama" : "Buat folder"}
                </Button>
            </div>
        </form>
    );
}
