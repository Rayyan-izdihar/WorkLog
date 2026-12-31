"use client";

import { useState } from "react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";
import { kirimJson } from "@/lib/kirimJson";
import { LABEL_PERAN } from "@/lib/peran";

export default function FormAkun({ daftarPeran, onSaved, onCancel }) {
    const [form, setForm] = useState({ nama: "", email: "", kataSandi: "", peran: "user" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const ubah = (kunci) => (nilai) => setForm((lama) => ({ ...lama, [kunci]: nilai }));

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const { ok, data } = await kirimJson("/api/admin/pengguna", "POST", form);
        setLoading(false);

        if (!ok) {
            setError(data.pesan);
            return;
        }

        onSaved(data.pesan);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <KotakPesan jenis="galat" teks={error} />

            <KolomIsian label="Nama" nama="nama" nilai={form.nama} saatBerubah={ubah("nama")} maxLength={100} autoFocus />
            <KolomIsian
                label="Email"
                nama="email"
                jenis="email"
                nilai={form.email}
                saatBerubah={ubah("email")}
                placeholder="nama@gmail.com"
                autoComplete="off"
            />
            <KolomIsian
                label="Password awal"
                nama="password"
                jenis="password"
                nilai={form.kataSandi}
                saatBerubah={ubah("kataSandi")}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
            />

            {daftarPeran.length > 1 && (
                <KolomIsian
                    label="Peran"
                    nama="peran"
                    nilai={form.peran}
                    saatBerubah={ubah("peran")}
                    pilihan={daftarPeran.map((peran) => ({ nilai: peran, label: LABEL_PERAN[peran] }))}
                />
            )}

            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={onCancel} disabled={loading}>
                    Batal
                </Button>
                <Button type="submit" loading={loading}>
                    Buat akun
                </Button>
            </div>
        </form>
    );
}
