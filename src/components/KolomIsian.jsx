"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Satu kolom isian formulir: label di atas, kotak isian di bawah.
// ikon: komponen ikon dari lucide-react, ditampilkan di kiri kotak isian.
// jenis = "password": muncul tombol mata untuk melihat/menyembunyikan isinya.
// multiline: kotak isian beberapa baris (textarea).
// required: wajib diisi atau tidak (bawaan: wajib). Jika tidak wajib, label diberi tulisan "(opsional)".
export default function KolomIsian({ label, nama, jenis = "text", nilai, saatBerubah, placeholder, autoComplete, ikon: Ikon, required = true, multiline = false, maxLength, autoFocus = false }) {
    const [terlihat, setTerlihat] = useState(false);

    const adalahPassword = jenis === "password" && !multiline;
    const jenisSebenarnya = adalahPassword && terlihat ? "text" : jenis;

    const kelasInput = `w-full rounded-control border border-line bg-mist py-3 text-ink placeholder:text-ink-soft/60 focus:border-brand-500 focus:bg-paper focus:outline-none ${
        Ikon ? "pl-12" : "pl-4"
    } ${adalahPassword ? "[&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-credentials-auto-fill-button]:hidden pr-12" : "pr-4"}`;

    const propsBersama = {
        id: nama,
        name: nama,
        value: nilai,
        onChange: (e) => saatBerubah(e.target.value),
        placeholder,
        required,
        maxLength,
        autoFocus,
    };

    return (
        <div>
            <label htmlFor={nama} className="mb-2 block text-sm font-medium text-ink">
                {label}
                {!required && <span className="font-normal text-ink-soft"> (opsional)</span>}
            </label>

            <div className="relative">
                {Ikon && (
                    <Ikon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
                )}

                {multiline ? (
                    <textarea {...propsBersama} rows={3} className={`${kelasInput} resize-none`} />
                ) : (
                    <input {...propsBersama} type={jenisSebenarnya} autoComplete={autoComplete} className={kelasInput} />
                )}

                {adalahPassword && (
                    <button
                        type="button"
                        onClick={() => setTerlihat(!terlihat)}
                        aria-label={terlihat ? "Sembunyikan password" : "Tampilkan password"}
                        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-ink-soft hover:bg-mint hover:text-brand-600"
                    >
                        {terlihat ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                    </button>
                )}
            </div>
        </div>
    );
}