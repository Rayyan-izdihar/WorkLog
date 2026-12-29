"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronRight, Lightbulb, X } from "lucide-react";

// Panel samping berisi penjelasan satu pertanyaan.
// panel: null (tertutup) atau { judul, ringkasan, saran, tugas }
export default function PanelDetail({ panel, onClose }) {
    const dialogRef = useRef(null);
    const terbuka = panel !== null;

    useEffect(() => {
        const dialog = dialogRef.current;

        if (terbuka && !dialog.open) {
            dialog.showModal();
        } else if (!terbuka && dialog.open) {
            dialog.close();
        }
    }, [terbuka]);

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            onClick={(e) => e.target === dialogRef.current && onClose()}
            aria-label={panel?.judul}
            className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-md bg-paper text-ink backdrop:bg-ink/40"
        >
            {panel && (
                <div className="min-h-full space-y-4 p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold">{panel.judul}</h2>
                            <p className="mt-1 text-sm text-ink-soft">{panel.ringkasan}</p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup panel"
                            className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-mint"
                        >
                            <X className="size-5" />
                        </button>
                    </div>

                    {panel.saran && (
                        <p className="flex gap-3 rounded-2xl bg-sun-soft p-4 text-sm font-medium">
                            <Lightbulb className="size-5 shrink-0" />
                            {panel.saran}
                        </p>
                    )}

                    <ul className="space-y-2">
                        {panel.tugas.map((tugas) => (
                            <li key={tugas.id_tugas}>
                                <Link
                                    href={`/tugas/${tugas.id_tugas}`}
                                    className="flex items-center gap-3 rounded-2xl bg-mist p-3 hover:bg-mint"
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">{tugas.judul}</span>
                                        <span className="block truncate text-xs text-ink-soft">{tugas.letak}</span>
                                        <span className="mt-1 block text-xs font-medium text-brand-600">{tugas.alasan}</span>
                                    </span>
                                    <ChevronRight className="size-4 shrink-0 text-ink-soft" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </dialog>
    );
}