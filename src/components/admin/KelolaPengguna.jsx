"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, UserCheck, UserPlus, UserX, Users } from "lucide-react";
import FormAkun from "@/components/admin/FormAkun";
import Button from "@/components/Button";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { useToast } from "@/components/layout/ToastProvider";
import { formatTanggal, formatWaktu } from "@/lib/format";
import { kirimJson } from "@/lib/kirimJson";
import { LABEL_PERAN } from "@/lib/peran";

// Kolom tabel di layar lebar. Di layar kecil tiap baris bertumpuk dengan label.
const KOLOM = "xl:grid-cols-[minmax(0,1fr)_7rem_6rem_7rem_10rem_3.5rem_9.5rem]";
const JUDUL_KOLOM = ["Nama", "Peran", "Status", "Daftar", "Login terakhir", "Tugas", "Aksi"];

function Sel({ label, className = "", children }) {
    return (
        <div className={`min-w-0 ${className}`}>
            <span className="mb-1 block text-xs text-ink-soft xl:hidden">{label}</span>
            {children}
        </div>
    );
}

export default function KelolaPengguna({ daftar, daftarPeran }) {
    const router = useRouter();
    const { showToast } = useToast();
    const [kataCari, setKataCari] = useState("");
    const [tambah, setTambah] = useState(false);
    const [target, setTarget] = useState(null); // akun yang akan dinonaktifkan
    const [loading, setLoading] = useState(false);

    // Live search: daftar disaring setiap kali isi kotak pencarian berubah.
    const cari = kataCari.trim().toLowerCase();
    const tampil = daftar.filter((akun) => `${akun.nama} ${akun.email}`.toLowerCase().includes(cari));

    async function ubahAktif(akun, aktif) {
        setLoading(true);
        const { ok, data } = await kirimJson(`/api/admin/pengguna/${akun.id_pengguna}`, "PATCH", { aktif });
        setLoading(false);
        setTarget(null);
        showToast(data.pesan, ok ? "success" : "error");
        router.refresh();
    }

    return (
        <div className="space-y-4 pb-4">
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative w-full sm:max-w-sm sm:flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 text-ink-soft" />
                    <input
                        type="text"
                        value={kataCari}
                        onChange={(e) => setKataCari(e.target.value)}
                        placeholder="Cari nama atau email..."
                        aria-label="Cari nama atau email"
                        className="w-full rounded-full border border-line bg-paper py-2.5 pr-4 pl-11 text-sm placeholder:text-ink-soft/70 focus:border-brand-500 focus:outline-none"
                    />
                </div>
                <Button icon={UserPlus} className="ml-auto" onClick={() => setTambah(true)}>
                    Tambah akun
                </Button>
            </div>

            {tampil.length === 0 ? (
                <EmptyState icon={Users} title={cari ? "Akun tidak ditemukan" : "Belum ada akun"} />
            ) : (
                <Card jarak="p-0">
                    <div
                        className={`hidden items-center gap-4 border-b border-line px-6 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase xl:grid ${KOLOM}`}
                    >
                        {JUDUL_KOLOM.map((judul) => (
                            <span key={judul}>{judul}</span>
                        ))}
                    </div>

                    <ul>
                        {tampil.map((akun) => (
                            <li
                                key={akun.id_pengguna}
                                className={`grid grid-cols-2 items-center gap-x-4 gap-y-3 border-b border-line px-6 py-4 text-sm last:border-b-0 ${KOLOM}`}
                            >
                                <div className="col-span-2 min-w-0 xl:col-span-1">
                                    <p className="truncate text-base font-semibold">{akun.nama}</p>
                                    <p className="truncate text-ink-soft">{akun.email}</p>
                                </div>

                                <Sel label="Peran">
                                    <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-brand-700">
                                        {LABEL_PERAN[akun.peran]}
                                    </span>
                                </Sel>

                                <Sel label="Status">
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            akun.aktif ? "bg-brand-50 text-brand-700" : "bg-coral-soft text-status-terlambat"
                                        }`}
                                    >
                                        {akun.aktif ? "Aktif" : "Nonaktif"}
                                    </span>
                                </Sel>

                                <Sel label="Daftar">{formatTanggal(akun.tanggal_daftar)}</Sel>
                                <Sel label="Login terakhir">
                                    {akun.login_terakhir ? formatWaktu(akun.login_terakhir) : "Belum pernah"}
                                </Sel>
                                <Sel label="Tugas">{akun.peran === "user" ? akun.jumlah_tugas : "-"}</Sel>

                                <Sel label="Aksi">
                                    {!daftarPeran.includes(akun.peran) ? (
                                        "-"
                                    ) : akun.aktif ? (
                                        <Button size="sm" variant="dangerSoft" icon={UserX} onClick={() => setTarget(akun)}>
                                            Nonaktifkan
                                        </Button>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            icon={UserCheck}
                                            disabled={loading}
                                            onClick={() => ubahAktif(akun, true)}
                                        >
                                            Aktifkan
                                        </Button>
                                    )}
                                </Sel>
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            <Modal open={tambah} onClose={() => setTambah(false)} title="Tambah akun">
                <FormAkun
                    daftarPeran={daftarPeran}
                    onCancel={() => setTambah(false)}
                    onSaved={(pesan) => {
                        setTambah(false);
                        showToast(pesan);
                        router.refresh();
                    }}
                />
            </Modal>

            <ConfirmDialog
                open={Boolean(target)}
                title="Nonaktifkan akun?"
                message={`${target?.nama} tidak dapat login sampai diaktifkan kembali. Datanya tidak dihapus.`}
                confirmLabel="Nonaktifkan"
                loading={loading}
                onConfirm={() => ubahAktif(target, false)}
                onCancel={() => setTarget(null)}
            />
        </div>
    );
}
