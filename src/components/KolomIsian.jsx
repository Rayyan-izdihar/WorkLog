"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function KolomIsian({
    label,
    nama,
    jenis = "text",
    nilai,
    saatBerubah,
    placeholder,
    autoComplete,
    ikon: Ikon,
    required = true,
    multiline = false,
    pilihan,
    maxLength,
    min,
    autoFocus = false,
}) {
    const [terlihat, setTerlihat] = useState(false);

    const adalahPassword = jenis === "password" && !multiline && !pilihan;
    const jenisSebenarnya = adalahPassword && terlihat ? "text" : jenis;

    const kelasInput = `w-full rounded-control border border-line bg-mist py-3 text-ink placeholder:text-ink-soft/60 focus:border-brand-500 focus:bg-paper focus:outline-none ${
        Ikon ? "[&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-credentials-auto-fill-button]:hidden pl-12" : "pl-4"
    } ${adalahPassword ? "pr-12" : "pr-4"}`;

    const propsBersama = {
        id: nama,
        name: nama,
        value: nilai,
        onChange: (e) => saatBerubah(e.target.value),
        required,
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

                {pilihan ? (
                    <select {...propsBersama} className={`${kelasInput} cursor-pointer`}>
                        {pilihan.map((item) => (
                            <option key={item.nilai} value={item.nilai}>
                                {item.label}
                            </option>
                        ))}
                    </select>
                ) : multiline ? (
                    <textarea
                        {...propsBersama}
                        placeholder={placeholder}
                        maxLength={maxLength}
                        rows={3}
                        className={`${kelasInput} resize-none`}
                    />
                ) : (
                    <input
                        {...propsBersama}
                        type={jenisSebenarnya}
                        min={min}
                        placeholder={placeholder}
                        maxLength={maxLength}
                        autoComplete={autoComplete}
                        className={kelasInput}
                    />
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