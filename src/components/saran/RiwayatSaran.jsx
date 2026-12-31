"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import Modal from "@/components/Modal";
import KartuSaran from "@/components/saran/KartuSaran";

// Isi yang melebihi kira-kira 4 baris diberi tombol "Selengkapnya".
function cekPanjang(isi) {
    return isi.length > 130 || isi.split("\n").length > 4;
}

function TandaMenarik({ menarik }) {
    if (!menarik) return null;

    return (
        <span title="Menarik" className="text-status-proses">
            <Bookmark className="size-6" fill="currentColor" aria-label="Menarik" />
        </span>
    );
}

export default function RiwayatSaran({ daftar }) {
    const [dibuka, setDibuka] = useState(null);

    return (
        <>
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {daftar.map((saran) => (
                    <li key={saran.id_saran}>
                        <KartuSaran saran={saran} penanda={<TandaMenarik menarik={saran.menarik} />} potong="line-clamp-4">
                            {cekPanjang(saran.isi) && (
                                <button
                                    type="button"
                                    onClick={() => setDibuka(saran)}
                                    className="mt-auto cursor-pointer self-start pt-3 text-sm font-semibold text-brand-600"
                                >
                                    Selengkapnya
                                </button>
                            )}
                        </KartuSaran>
                    </li>
                ))}
            </ul>

            <Modal open={Boolean(dibuka)} onClose={() => setDibuka(null)} title={dibuka?.judul}>
                <p className="text-sm break-words whitespace-pre-line">{dibuka?.isi}</p>
            </Modal>
        </>
    );
}
