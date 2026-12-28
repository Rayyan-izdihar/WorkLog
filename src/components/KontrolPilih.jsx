"use client";

import { SquareCheck, X } from "lucide-react";
import Checkbox from "@/components/Checkbox";

// Tingginya sama dengan tombol "Urutkan", supaya sejajar dalam satu baris.
const GAYA = "inline-flex h-[2.625rem] items-center rounded-full border border-line bg-paper text-sm font-medium text-ink";

// Tombol "Pilih". Saat mode pilih, berubah menjadi kapsul berisi tombol keluar (X) dan "Pilih semua".
// mode: hasil useModePilih.
export default function KontrolPilih({ mode }) {
    const jumlah = mode.dipilih.length;

    if (!mode.aktif) {
        return (
            <button
                type="button"
                onClick={mode.mulai}
                disabled={mode.total === 0}
                className={`${GAYA} gap-2 px-4 transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-50`}
            >
                <SquareCheck className="size-4 text-brand-600" />
                Pilih
            </button>
        );
    }

    return (
        <div className={`${GAYA} gap-2 pr-4 pl-1`}>
            <button
                type="button"
                onClick={mode.keluar}
                aria-label="Keluar dari mode pilih"
                className="grid size-8 place-items-center rounded-full text-ink-soft transition-colors hover:bg-mint hover:text-brand-600"
            >
                <X className="size-4" />
            </button>

            <span className="h-5 w-px bg-line" />

            <label className="flex cursor-pointer items-center gap-2 pl-1">
                <Checkbox
                    checked={mode.total > 0 && jumlah === mode.total}
                    indeterminate={jumlah > 0 && jumlah < mode.total}
                    onChange={(nilai) => mode.pilihSemua(nilai)}
                    label="Pilih semua"
                />
                Pilih semua
            </label>
        </div>
    );
}
