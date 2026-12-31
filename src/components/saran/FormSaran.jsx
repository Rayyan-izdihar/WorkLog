"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PenLine, Send } from "lucide-react";
import Button from "@/components/Button";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";
import Modal from "@/components/Modal";
import { useToast } from "@/components/layout/ToastProvider";
import { DAFTAR_JENIS_SARAN } from "@/lib/daftarPilihan";
import { kirimJson } from "@/lib/kirimJson";

const FORM_KOSONG = { jenis: "Fitur", judul: "", isi: "" };
const PILIHAN_JENIS = DAFTAR_JENIS_SARAN.map((jenis) => ({ nilai: jenis, label: jenis }));

export default function FormSaran() {
    const router = useRouter();
    const { showToast } = useToast();
    const [form, setForm] = useState(FORM_KOSONG);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [terbuka, setTerbuka] = useState(false);

    const ubah = (kunci) => (nilai) => setForm((lama) => ({ ...lama, [kunci]: nilai }));

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const { ok, data } = await kirimJson("/api/saran", "POST", form);
        setLoading(false);

        if (!ok) {
            setError(data.pesan);
            return;
        }

        setForm(FORM_KOSONG);
        setTerbuka(false);
        showToast(data.pesan);
        router.refresh();
    }

    // Isian disimpan di sini, jadi tidak hilang saat Modal ditutup.
    return (
        <>
            <Button icon={PenLine} onClick={() => setTerbuka(true)}>
                Tulis saran
            </Button>

            <Modal open={terbuka} onClose={() => setTerbuka(false)} title="Tulis saran">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <KotakPesan jenis="galat" teks={error} />

                    <KolomIsian label="Jenis" nama="jenis" nilai={form.jenis} saatBerubah={ubah("jenis")} pilihan={PILIHAN_JENIS} />
                    <KolomIsian label="Judul" nama="judul" nilai={form.judul} saatBerubah={ubah("judul")} maxLength={100} />
                    <KolomIsian
                        label="Isi saran"
                        nama="isi"
                        nilai={form.isi}
                        saatBerubah={ubah("isi")}
                        placeholder="Minimal 10 karakter"
                        maxLength={1000}
                        multiline
                    />

                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-ink-soft">{form.isi.length}/1000</span>
                        <Button type="submit" icon={Send} loading={loading}>
                            Kirim
                        </Button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
