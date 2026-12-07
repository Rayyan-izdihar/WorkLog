"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Satu kolom isian formulir: label di atas, kotak isian di bawah.
// ikon: komponen ikon dari lucide-react, ditampilkan di kiri kotak isian.
// Jika jenis = "password", muncul tombol mata untuk melihat/menyembunyikan isinya.
export default function KolomIsian({ label, nama, jenis = "text", nilai, saatBerubah, placeholder, autoComplete, ikon: Ikon }) {
    const [terlihat, setTerlihat] = useState(false);

    const password = jenis === "password";
    const tipeSebenarnya = password && terlihat ? "text" : jenis;

    return (
        <div>
            <label htmlFor={nama} className="mb-2 block text-sm font-medium text-ink">
                {label}
            </label>

            <div className="relative">
                {Ikon && (
                    <Ikon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
                )}

                <input
                    id={nama}
                    name={nama}
                    type={tipeSebenarnya}
                    value={nilai}
                    onChange={(e) => saatBerubah(e.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    required
                    className={`w-full rounded-control border border-line bg-mist py-3 text-ink placeholder:text-ink-soft/60 focus:border-brand-500 focus:bg-paper focus:outline-none 
                        ${Ikon ? "pl-12" : "pl-4"} ${password ? " [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-credentials-auto-fill-button]:hidden pr-12" : "pr-4"}`}
                />

                {password && (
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