"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Save, Trash2 } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Button from "@/components/Button";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/layout/ToastProvider";
import LevelBadge from "@/components/tugas/LevelBadge";
import Linimasa from "@/components/tugas/Linimasa";
import PrioritasBadge from "@/components/tugas/PrioritasBadge";
import StatusSelect from "@/components/tugas/StatusSelect";
import usePenjagaPerubahan from "@/hooks/usePenjagaPerubahan";
import { DAFTAR_LEVEL, DAFTAR_PRIORITAS, DAFTAR_STATUS } from "@/lib/daftarPilihan";
import { formatTanggal, formatWaktu } from "@/lib/format";
import { kirimJson } from "@/lib/kirimJson";

// Satu baris keterangan: label di kiri, isi di kanan.
function BarisInfo({ label, children }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="min-w-0 text-right text-sm font-medium">{children}</dd>
        </div>
    );
}

const GAYA_ISIAN =
    "w-full rounded-xl border border-line bg-mist px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:bg-paper focus:outline-none";

// Teks yang diketik menggantikan judul atau deskripsi di tempatnya.
const GAYA_TEKS =
    "-mx-2 block w-[calc(100%+1rem)] resize-none overflow-hidden rounded-lg bg-transparent px-2 break-words placeholder:text-ink-soft/60 focus:bg-mist focus:outline-none";

// Nilai awal isian, diambil dari data tugas yang tersimpan.
function buatDraf(tugas) {
    return {
        judul: tugas.judul,
        deskripsi: tugas.deskripsi ?? "",
        status: tugas.status,
        deadline: tugas.deadline,
        prioritas: tugas.prioritas,
        level: tugas.level ?? "",
        id_folder: String(tugas.id_folder ?? 0), // "0" berarti tanpa folder
        id_kategori: String(tugas.id_kategori),
    };
}

// Textarea yang tingginya mengikuti isi.
function TeksLangsung({ ref, value, ...props }) {
    const dalamRef = useRef(null);
    const elemenRef = ref ?? dalamRef;

    useEffect(() => {
        const elemen = elemenRef.current;

        elemen.style.height = "auto";
        elemen.style.height = `${elemen.scrollHeight}px`;
    }, [value, elemenRef]);

    return <textarea ref={elemenRef} value={value} rows={1} {...props} />;
}

function Pilihan({ label, value, onChange, children }) {
    return (
        <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={GAYA_ISIAN}>
            {children}
        </select>
    );
}

// Isi halaman /tugas/[id]: kiri berisi judul, aksi, deskripsi, dan linimasa; kanan berisi keterangan.
export default function TugasDetail({ tugas, daftarFolder, daftarKategori, mulaiEdit }) {
    const router = useRouter();
    const { showToast } = useToast();

    // draf null berarti sedang tidak mengedit.
    const [draf, setDraf] = useState(() => (mulaiEdit ? buatDraf(tugas) : null));
    const [saving, setSaving] = useState(false);
    const [buangOpen, setBuangOpen] = useState(false);
    const judulRef = useRef(null);
    const deskripsiRef = useRef(null);
    const editorRef = useRef(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const mengedit = draf !== null;
    const awal = buatDraf(tugas);
    // id_folder hanya penyaring daftar kategori, jadi tidak dihitung sebagai perubahan.
    const berubah = mengedit && Object.keys(awal).some((kunci) => kunci !== "id_folder" && draf[kunci] !== awal[kunci]);
    const penjaga = usePenjagaPerubahan(berubah);
    const dibuatTanggal = tugas.dibuat_pada.slice(0, 10);

    function ubah(kunci, nilai) {
        setDraf((lama) => ({ ...lama, [kunci]: nilai }));
    }

    function ubahFolder(idFolder) {
        setDraf((lama) => ({
            ...lama,
            id_folder: idFolder,
            id_kategori: idFolder === awal.id_folder ? awal.id_kategori : "",
        }));
    }

    async function simpan() {
        if (saving) {
            return;
        }

        if (!draf.id_kategori) {
            showToast("Pilih kategori tujuan", "error");
            return;
        }

        if (draf.deadline && draf.deadline !== tugas.deadline && draf.deadline < dibuatTanggal) {
            showToast("Deadline tidak boleh sebelum tanggal tugas dibuat", "error");
            return;
        }

        if (!berubah) {
            setDraf(null);
            return;
        }

        setSaving(true);
        const { ok, data } = await kirimJson(`/api/tugas/${tugas.id_tugas}`, "PATCH", draf);
        setSaving(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        setDraf(null);
        showToast(data.pesan);
        router.refresh();
    }

    // Saat mode edit aktif, kursor langsung di akhir judul.
    useEffect(() => {
        if (mengedit) {
            const elemen = judulRef.current;

            elemen.focus();
            elemen.setSelectionRange(elemen.value.length, elemen.value.length);
        }
    }, [mengedit]);

    // Tanda ?edit=1 dibuang agar refresh tidak membuka mode edit lagi.
    useEffect(() => {
        if (mulaiEdit) {
            window.history.replaceState(null, "", `/tugas/${tugas.id_tugas}`);
        }
    }, [mulaiEdit, tugas.id_tugas]);

    // Ctrl+S (Cmd+S) menyimpan. Escape keluar; jika ada perubahan, ditanya dulu.
    useEffect(() => {
        if (!mengedit) {
            return;
        }

        function handleKeyDown(e) {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();

                if (!document.querySelector("dialog[open]")) {
                    simpan();
                }

                return;
            }

            const diEditor = e.target === document.body || editorRef.current?.contains(e.target);

            if (e.key === "Escape" && diEditor && !document.querySelector("dialog[open]")) {
                e.preventDefault();

                if (berubah) {
                    setBuangOpen(true);
                } else {
                    setDraf(null);
                }
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => document.removeEventListener("keydown", handleKeyDown);
    });

    async function handleHapusTugas() {
        setDeleting(true);

        const { ok, data } = await kirimJson(`/api/tugas/${tugas.id_tugas}`, "DELETE");
        setDeleting(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        showToast(data.pesan);
        router.push(`/kategori/${tugas.id_kategori}`);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <Breadcrumb
                        items={[
                            { label: "Semua kategori", href: "/kategori" },
                            ...(tugas.id_folder
                                ? [{ label: tugas.nama_folder, href: `/kategori?folder=${tugas.id_folder}` }]
                                : []),
                            { label: tugas.nama_kategori, href: `/kategori/${tugas.id_kategori}` },
                            { label: tugas.judul },
                        ]}
                    />
                </div>

                {mengedit && (
                    <p className="flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-600">
                        <span aria-hidden="true" className="size-2 rounded-full bg-brand-600" />
                        Mode edit
                    </p>
                )}
            </div>

            <div ref={editorRef} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
                <Card className={`space-y-6 self-start ${mengedit ? "ring-1 ring-brand-500" : ""}`}>
                    <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <h2 className="min-w-0 flex-1 basis-56 text-2xl leading-tight font-semibold break-words sm:text-3xl">
                                {mengedit ? (
                                    <TeksLangsung
                                        ref={judulRef}
                                        aria-label="Judul tugas"
                                        placeholder="Judul tugas"
                                        maxLength={150}
                                        value={draf.judul}
                                        onChange={(e) => ubah("judul", e.target.value.replace(/[\r\n]+/g, " "))}
                                        onKeyDown={(e) => {
                                            // Enter di judul pindah ke deskripsi.
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                deskripsiRef.current?.focus();
                                            }
                                        }}
                                        className={GAYA_TEKS}
                                    />
                                ) : (
                                    tugas.judul
                                )}
                            </h2>

                            <div className="ml-auto flex gap-2">
                                {mengedit ? (
                                    <>
                                        <Button size="sm" icon={Save} onClick={simpan} loading={saving} title="Ctrl+S">
                                            Simpan
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => setDraf(null)} disabled={saving}>
                                            Batal
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button variant="outline" size="sm" icon={Pencil} onClick={() => setDraf(awal)}>
                                            Edit
                                        </Button>
                                        <Button variant="dangerGhost" size="sm" icon={Trash2} onClick={() => setConfirmOpen(true)}>
                                            Hapus
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-line pb-6">
                        <h3 className="mb-2 text-sm font-semibold tracking-wide text-ink-soft uppercase">Deskripsi</h3>
                        {mengedit ? (
                            <TeksLangsung
                                ref={deskripsiRef}
                                aria-label="Deskripsi"
                                placeholder="Tulis deskripsi..."
                                maxLength={2000}
                                value={draf.deskripsi}
                                onChange={(e) => ubah("deskripsi", e.target.value)}
                                className={`${GAYA_TEKS} min-h-20`}
                            />
                        ) : (
                            <p className={`whitespace-pre-wrap break-words ${tugas.deskripsi ? "" : "text-ink-soft italic"}`}>
                                {tugas.deskripsi || "Tanpa deskripsi"}
                            </p>
                        )}
                    </div>

                    <Linimasa tugas={tugas} />
                </Card>

                <Card className={`self-start ${mengedit ? "ring-1 ring-brand-500" : ""}`}>
                    <h3 className="text-lg font-semibold">Keterangan</h3>

                    <dl className="mt-2">
                        <BarisInfo label="Status">
                            {mengedit ? (
                                <Pilihan label="Status" value={draf.status} onChange={(nilai) => ubah("status", nilai)}>
                                    {DAFTAR_STATUS.map((nilai) => (
                                        <option key={nilai}>{nilai}</option>
                                    ))}
                                </Pilihan>
                            ) : (
                                <StatusSelect idTugas={tugas.id_tugas} status={tugas.status} />
                            )}
                        </BarisInfo>

                        <BarisInfo label="Deadline">
                            {mengedit ? (
                                <input
                                    type="date"
                                    aria-label="Deadline"
                                    min={dibuatTanggal}
                                    value={draf.deadline}
                                    onChange={(e) => ubah("deadline", e.target.value)}
                                    className={GAYA_ISIAN}
                                />
                            ) : (
                                formatTanggal(tugas.deadline)
                            )}
                        </BarisInfo>

                        <BarisInfo label="Prioritas">
                            {mengedit ? (
                                <Pilihan label="Prioritas" value={draf.prioritas} onChange={(nilai) => ubah("prioritas", nilai)}>
                                    {DAFTAR_PRIORITAS.map((nilai) => (
                                        <option key={nilai}>{nilai}</option>
                                    ))}
                                </Pilihan>
                            ) : (
                                <PrioritasBadge prioritas={tugas.prioritas} />
                            )}
                        </BarisInfo>

                        <BarisInfo label="Level">
                            {mengedit ? (
                                <Pilihan label="Level" value={draf.level} onChange={(nilai) => ubah("level", nilai)}>
                                    <option value="">Tanpa level</option>
                                    {DAFTAR_LEVEL.map((nilai) => (
                                        <option key={nilai}>{nilai}</option>
                                    ))}
                                </Pilihan>
                            ) : (
                                <LevelBadge level={tugas.level} />
                            )}
                        </BarisInfo>

                        {mengedit ? (
                            <BarisInfo label="Folder">
                                <Pilihan label="Folder" value={draf.id_folder} onChange={ubahFolder}>
                                    <option value="0">Tanpa folder</option>
                                    {daftarFolder.map((folder) => (
                                        <option key={folder.id_folder} value={folder.id_folder}>
                                            {folder.nama}
                                        </option>
                                    ))}
                                </Pilihan>
                            </BarisInfo>
                        ) : (
                            tugas.id_folder && (
                                <BarisInfo label="Folder">
                                    <Link
                                        href={`/kategori?folder=${tugas.id_folder}`}
                                        className="block truncate hover:text-brand-600"
                                        title={tugas.nama_folder}
                                    >
                                        {tugas.nama_folder}
                                    </Link>
                                </BarisInfo>
                            )
                        )}

                        <BarisInfo label="Kategori">
                            {mengedit ? (
                                <Pilihan label="Kategori" value={draf.id_kategori} onChange={(nilai) => ubah("id_kategori", nilai)}>
                                    <option value="" disabled>
                                        Pilih kategori
                                    </option>
                                    {daftarKategori
                                        .filter((kategori) => String(kategori.id_folder ?? 0) === draf.id_folder)
                                        .map((kategori) => (
                                            <option key={kategori.id_kategori} value={kategori.id_kategori}>
                                                {kategori.nama}
                                            </option>
                                        ))}
                                </Pilihan>
                            ) : (
                                <Link
                                    href={`/kategori/${tugas.id_kategori}`}
                                    className="inline-flex items-center gap-2 hover:text-brand-600"
                                >
                                    <span
                                        className="size-3 shrink-0 rounded-full"
                                        style={{ backgroundColor: tugas.warna_kategori }}
                                    />
                                    <span className="truncate">{tugas.nama_kategori}</span>
                                </Link>
                            )}
                        </BarisInfo>

                        <BarisInfo label="Diubah">{formatWaktu(tugas.diubah_pada)}</BarisInfo>
                    </dl>
                </Card>
            </div>

            <ConfirmDialog
                open={confirmOpen}
                title="Hapus tugas?"
                message={`Tugas "${tugas.judul}" akan dipindahkan ke sampah. Kamu masih bisa memulihkannya dari halaman Sampah.`}
                loading={deleting}
                onConfirm={handleHapusTugas}
                onCancel={() => setConfirmOpen(false)}
            />

            <ConfirmDialog
                open={penjaga.menunggu || buangOpen}
                title="Buang perubahan?"
                message="Ada perubahan yang belum disimpan."
                cancelLabel="Lanjut mengedit"
                confirmLabel="Buang perubahan"
                onConfirm={() => {
                    setDraf(null);
                    setBuangOpen(false);
                    penjaga.buang();
                }}
                onCancel={() => {
                    setBuangOpen(false);
                    penjaga.batal();
                }}
            />
        </div>
    );
}
