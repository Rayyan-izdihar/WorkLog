"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, ChevronLeft, ChevronRight, MessageSquareText, Trash2 } from "lucide-react";
import Button from "@/components/Button";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import KartuSaran from "@/components/saran/KartuSaran";
import { useToast } from "@/components/layout/ToastProvider";
import { DAFTAR_JENIS_SARAN } from "@/lib/daftarPilihan";
import { kirimJson } from "@/lib/kirimJson";

const GAYA_HALAMAN = "grid size-11 place-items-center rounded-full bg-paper shadow-card hover:bg-mint";

function alamat({ jenis, hanyaMenarik, halaman = 1 }) {
    const params = new URLSearchParams({ halaman });

    if (jenis) params.set("jenis", jenis);
    if (hanyaMenarik) params.set("filter", "menarik");

    return `/admin/saran?${params}`;
}

function gayaChip(aktif) {
    return `flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold ${
        aktif ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-paper text-ink-soft hover:bg-mint"
    }`;
}

export default function DaftarSaran({ daftar, halaman, totalHalaman, jenis, hanyaMenarik }) {
    const router = useRouter();
    const { showToast } = useToast();
    const [target, setTarget] = useState(null); // saran yang akan dihapus
    const [loading, setLoading] = useState(false);

    async function kirim(saran, method, body) {
        setLoading(true);
        const { ok, data } = await kirimJson(`/api/admin/saran/${saran.id_saran}`, method, body);
        setLoading(false);
        setTarget(null);
        showToast(data.pesan, ok ? "success" : "error");
        router.refresh();
    }

    return (
        <div className="space-y-4 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <nav className="flex flex-wrap gap-2" aria-label="Jenis saran">
                    {["", ...DAFTAR_JENIS_SARAN].map((item) => (
                        <Link
                            key={item}
                            href={alamat({ jenis: item, hanyaMenarik })}
                            aria-current={jenis === item ? "true" : undefined}
                            className={gayaChip(jenis === item)}
                        >
                            {item || "Semua"}
                        </Link>
                    ))}
                </nav>

                <Link
                    href={alamat({ jenis, hanyaMenarik: !hanyaMenarik })}
                    aria-current={hanyaMenarik ? "true" : undefined}
                    className={`ml-auto ${gayaChip(hanyaMenarik)}`}
                >
                    <Bookmark className="size-4" fill={hanyaMenarik ? "currentColor" : "none"} aria-hidden="true" />
                    Menarik
                </Link>
            </div>

            {daftar.length === 0 ? (
                <EmptyState icon={MessageSquareText} title={jenis || hanyaMenarik ? "Tidak ada saran yang cocok" : "Belum ada saran"} />
            ) : (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {daftar.map((saran) => (
                        <li key={saran.id_saran}>
                            <KartuSaran
                                saran={saran}
                                penanda={
                                    <div className="flex shrink-0 gap-2">
                                        <Button
                                            size="icon"
                                            variant={saran.menarik ? "sun" : "secondary"}
                                            icon={Bookmark}
                                            isi={saran.menarik}
                                            aria-label={saran.menarik ? "Lepas tanda menarik" : "Simpan sebagai menarik"}
                                            title={saran.menarik ? "Lepas tanda menarik" : "Simpan sebagai menarik"}
                                            aria-pressed={saran.menarik}
                                            disabled={loading}
                                            onClick={() => kirim(saran, "PATCH", { menarik: !saran.menarik })}
                                        />
                                        <Button
                                            size="icon"
                                            variant="dangerSoft"
                                            icon={Trash2}
                                            aria-label="Hapus saran"
                                            title="Hapus saran"
                                            onClick={() => setTarget(saran)}
                                        />
                                    </div>
                                }
                            />
                        </li>
                    ))}
                </ul>
            )}

            {totalHalaman > 1 && (
                <div className="flex items-center justify-center gap-4">
                    {halaman > 1 && (
                        <Link href={alamat({ jenis, hanyaMenarik, halaman: halaman - 1 })} aria-label="Halaman sebelumnya" className={GAYA_HALAMAN}>
                            <ChevronLeft className="size-5" />
                        </Link>
                    )}
                    <span className="text-sm font-medium">
                        {halaman} / {totalHalaman}
                    </span>
                    {halaman < totalHalaman && (
                        <Link href={alamat({ jenis, hanyaMenarik, halaman: halaman + 1 })} aria-label="Halaman berikutnya" className={GAYA_HALAMAN}>
                            <ChevronRight className="size-5" />
                        </Link>
                    )}
                </div>
            )}

            <ConfirmDialog
                open={Boolean(target)}
                title="Hapus saran?"
                message="Saran dihapus permanen, termasuk dari riwayat pengirimnya."
                loading={loading}
                onConfirm={() => kirim(target, "DELETE")}
                onCancel={() => setTarget(null)}
            />
        </div>
    );
}
