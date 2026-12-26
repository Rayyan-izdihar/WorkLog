"use client";

// Kotak centang. indeterminate: sebagian terpilih (dipakai pada "pilih semua").
export default function Checkbox({ checked, indeterminate = false, onChange, label, className = "" }) {
    return (
        <input
            type="checkbox"
            checked={checked}
            ref={(el) => {
                if (el) {
                    el.indeterminate = indeterminate;
                }
            }}
            onChange={(e) => onChange(e.target.checked)}
            aria-label={label}
            className={`size-[1.125rem] shrink-0 cursor-pointer rounded accent-brand-600 ${className}`}
        />
    );
}
