"use client";

import { useState } from "react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";

// Formulir memindahkan kategori terpilih ke satu folder (atau "Tanpa folder").
// onPindah(idFolder): idFolder null berarti tanpa folder.
export default function FormPindahKategori({ jumlah, daftarFolder, memproses, onPindah, onCancel }) {
    const [idFolder, setIdFolder] = useState("");

    const pilihanFolder = [
        { nilai: "", label: "Tanpa folder" },
        ...daftarFolder.map((folder) => ({ nilai: String(folder.id_folder), label: folder.nama })),
    ];

    function handleSubmit(e) {
        e.preventDefault();
        onPindah(idFolder === "" ? null : Number(idFolder));
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <p className="text-ink-soft">Pilih folder tujuan untuk {jumlah} kategori terpilih.</p>

            <KolomIsian
                label="Folder tujuan"
                nama="folder_tujuan"
                nilai={idFolder}
                saatBerubah={setIdFolder}
                pilihan={pilihanFolder}
                required={false}
            />

            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={onCancel} disabled={memproses}>
                    Batal
                </Button>
                <Button type="submit" loading={memproses}>
                    Pindahkan
                </Button>
            </div>
        </form>
    );
}
