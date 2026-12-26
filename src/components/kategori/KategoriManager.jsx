"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileDown, Folder, FolderInput, FolderPlus, Inbox, LayoutGrid, Pencil, Pin, PinOff, Plus, Trash2 } from "lucide-react";
import ActionMenu from "@/components/ActionMenu";
import BarAksiMassal from "@/components/BarAksiMassal";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Checkbox from "@/components/Checkbox";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import MenuUrutkan from "@/components/MenuUrutkan";
import Modal from "@/components/Modal";
import { useToast } from "@/components/layout/ToastProvider";
import FormFolder from "@/components/kategori/FormFolder";
import FormKategori from "@/components/kategori/FormKategori";
import FormPindahKategori from "@/components/kategori/FormPindahKategori";
import KategoriCard from "@/components/kategori/KategoriCard";
import PanelFolder from "@/components/kategori/PanelFolder";
import useUrutan from "@/hooks/useUrutan";
import { kirimJson } from "@/lib/kirimJson";
import { urutkanDaftar } from "@/lib/urutan";

const PILIHAN_URUTAN = [
    { kunci: "deadline", label: "Deadline" },
    { kunci: "nama", label: "Nama" },
    { kunci: "belum", label: "Belum selesai" },
    { kunci: "total", label: "Jumlah tugas" },
];

const BAWAAN_URUTAN = { kunci: "deadline", arah: "asc" };
const KUNCI_URUTAN = PILIHAN_URUTAN.map((pilihan) => pilihan.kunci);

// Nilai yang dibandingkan untuk tiap pilihan urutan. Kategori tanpa deadline (null) selalu di akhir.
const AMBIL_NILAI = {
    deadline: (kategori) => kategori.deadline_terdekat,
    nama: (kategori) => kategori.nama,
    belum: (kategori) => kategori.belum_selesai,
    total: (kategori) => kategori.total,
};

// Menjumlahkan kategori, tugas, tugas belum selesai, dan tugas terlambat dari sekumpulan kategori.
function hitungRingkasan(daftarKategori) {
    return daftarKategori.reduce(
        (hasil, kategori) => ({
            jumlahKategori: hasil.jumlahKategori + 1,
            totalTugas: hasil.totalTugas + kategori.total,
            belumSelesai: hasil.belumSelesai + kategori.belum_selesai,
            terlambat: hasil.terlambat + kategori.terlambat,
        }),
        { jumlahKategori: 0, totalTugas: 0, belumSelesai: 0, terlambat: 0 }
    );
}

// Mengatur seluruh isi halaman /kategori: panel folder di kiri, daftar kartu kategori di kanan,
// pop-up tambah/edit, dan konfirmasi hapus.
// Folder yang dipilih disimpan di alamat (?folder=...), supaya tombol kembali dan breadcrumb
// membawa pengguna ke folder yang sama. Data datang dari halaman (server); setelah ada perubahan
// yang berhasil, router.refresh() mengambilnya lagi.
export default function KategoriManager({ daftarKategori, daftarFolder }) {
    const router = useRouter();
    const parameter = useSearchParams();
    const { showToast } = useToast();

    // null = pop-up tertutup, "new" = tambah, objek = edit
    const [formKategori, setFormKategori] = useState(null);
    const [formFolder, setFormFolder] = useState(null);
    const [kategoriDihapus, setKategoriDihapus] = useState(null);
    const [folderDihapus, setFolderDihapus] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Pilihan massal berlaku untuk satu tampilan (konteks). Pindah folder otomatis mengosongkannya.
    const [pilihan, setPilihan] = useState({ konteks: null, ids: [] });
    const [pindahTerbuka, setPindahTerbuka] = useState(false);
    const [hapusMassalTerbuka, setHapusMassalTerbuka] = useState(false);
    const [memproses, setMemproses] = useState(false);
    const [mengunduh, setMengunduh] = useState(false);

    const [urutan, ubahUrutan] = useUrutan("kategori", BAWAAN_URUTAN, KUNCI_URUTAN);

    // Folder yang dipilih: "semua", "tanpa", atau id folder. Alamat yang tidak dikenal dianggap "semua".
    const pilihanUrl = parameter.get("folder");
    const idFolderValid = daftarFolder.some((folder) => String(folder.id_folder) === pilihanUrl);
    const terpilih = pilihanUrl === "tanpa" || idFolderValid ? pilihanUrl : "semua";

    function pilihFolder(nilai) {
        const alamat = nilai === "semua" ? "/kategori" : `/kategori?folder=${nilai}`;

        window.history.replaceState(null, "", alamat);
    }

    // Ringkasan tiap folder untuk panel kiri.
    const folderPanel = daftarFolder.map((folder) => {
        const ringkasan = hitungRingkasan(daftarKategori.filter((kategori) => kategori.id_folder === folder.id_folder));

        return { ...folder, jumlahKategori: ringkasan.jumlahKategori, terlambat: ringkasan.terlambat };
    });

    const folderAktif = folderPanel.find((folder) => String(folder.id_folder) === terpilih) ?? null;
    const namaFolder = new Map(daftarFolder.map((folder) => [folder.id_folder, folder.nama]));

    const kategoriFolder = daftarKategori.filter((kategori) => {
        if (terpilih === "semua") {
            return true;
        }

        return terpilih === "tanpa" ? kategori.id_folder === null : String(kategori.id_folder) === terpilih;
    });

    const ringkasan = hitungRingkasan(kategoriFolder);
    const kategoriTampil = urutkanDaftar(
        kategoriFolder,
        AMBIL_NILAI[urutan.kunci],
        urutan.arah,
        (kategori) => kategori.nama
    );

    // Hanya kategori yang sedang tampil yang dianggap terpilih.
    const kategoriDipilih = pilihan.konteks === terpilih
        ? kategoriTampil.filter((kategori) => pilihan.ids.includes(kategori.id_kategori))
        : [];
    const idDipilih = kategoriDipilih.map((kategori) => kategori.id_kategori);

    function handlePilih(id, nilai) {
        const baru = nilai ? [...idDipilih, id] : idDipilih.filter((item) => item !== id);

        setPilihan({ konteks: terpilih, ids: baru });
    }

    function handlePilihSemua(nilai) {
        setPilihan({ konteks: terpilih, ids: nilai ? kategoriTampil.map((kategori) => kategori.id_kategori) : [] });
    }

    const jumlahTanpaFolder = daftarKategori.filter((kategori) => kategori.id_folder === null).length;

    // Judul dan ikon kepala di sisi kanan
    let judul = "Semua kategori";
    let IkonJudul = LayoutGrid;

    if (terpilih === "tanpa") {
        judul = "Tanpa folder";
        IkonJudul = Inbox;
    } else if (folderAktif) {
        judul = folderAktif.nama;
        IkonJudul = Folder;
    }

    function handleKategoriSaved(pesan) {
        setFormKategori(null);
        showToast(pesan);
        router.refresh();
    }

    function handleFolderSaved(pesan, idFolderBaru) {
        setFormFolder(null);
        showToast(pesan);

        // Folder yang baru dibuat langsung dibuka.
        if (idFolderBaru) {
            pilihFolder(String(idFolderBaru));
        }

        router.refresh();
    }

    async function handleSematkan(folder) {
        const { ok, data } = await kirimJson(`/api/folder/${folder.id_folder}`, "PATCH", {
            disematkan: !folder.disematkan,
        });

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        showToast(data.pesan);
        router.refresh();
    }

    async function handleHapusKategori() {
        setDeleting(true);

        const { ok, data } = await kirimJson(`/api/kategori/${kategoriDihapus.id_kategori}`, "DELETE");
        setDeleting(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        setKategoriDihapus(null);
        showToast(data.pesan);
        router.refresh();
    }

    async function handleHapusFolder() {
        setDeleting(true);

        const { ok, data } = await kirimJson(`/api/folder/${folderDihapus.id_folder}`, "DELETE");
        setDeleting(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        setFolderDihapus(null);
        pilihFolder("semua");
        showToast(data.pesan);
        router.refresh();
    }

    // Memanggil API massal. Jika berhasil, pilihan dikosongkan dan halaman dimuat ulang.
    async function jalankanAksiMassal(method, body, tutupDialog) {
        setMemproses(true);

        const { ok, data } = await kirimJson("/api/kategori/massal", method, body);
        setMemproses(false);

        if (!ok) {
            showToast(data.pesan, "error");
            return;
        }

        tutupDialog();
        setPilihan({ konteks: null, ids: [] });
        showToast(data.pesan);
        router.refresh();
    }

    // Data PDF diambil dari server, lalu PDF dibuat di browser.
    async function handleUnduhPdf() {
        setMengunduh(true);

        const { ok, data } = await kirimJson("/api/kategori/pdf", "POST", { ids: idDipilih });

        if (!ok) {
            setMengunduh(false);
            showToast(data.pesan, "error");
            return;
        }

        try {
            // Pembuat PDF baru dimuat saat dibutuhkan.
            const { buatPdfTugas } = await import("@/lib/pdf");

            buatPdfTugas(data);
            showToast("PDF berhasil dibuat");
        } catch (error) {
            console.error("Gagal membuat PDF:", error);
            showToast("PDF gagal dibuat", "error");
        }

        setMengunduh(false);
    }

    const isEditingKategori = formKategori !== null && formKategori !== "new";
    const isEditingFolder = formFolder !== null && formFolder !== "new";

    // Folder yang sedang dibuka menjadi pilihan awal saat menambah kategori.
    const idFolderAwal = folderAktif ? String(folderAktif.id_folder) : "";

    function renderIsiKanan() {
        if (kategoriTampil.length > 0) {
            return (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {kategoriTampil.map((kategori) => (
                        <KategoriCard
                            key={kategori.id_kategori}
                            kategori={kategori}
                            letak={terpilih === "semua" ? (namaFolder.get(kategori.id_folder) ?? "Tanpa folder") : null}
                            dipilih={idDipilih.includes(kategori.id_kategori)}
                            onPilih={(nilai) => handlePilih(kategori.id_kategori, nilai)}
                            onEdit={setFormKategori}
                            onHapus={setKategoriDihapus}
                        />
                    ))}
                </div>
            );
        }

        if (terpilih === "semua") {
            return (
                <EmptyState
                    icon={FolderPlus}
                    title="Belum ada kategori"
                    description="Kategori adalah kelompok untuk tugas-tugasmu, misalnya Tugas Semester 1 atau Task Kantor. Kamu juga bisa mengelompokkan kategori ke dalam folder. Buat yang pertama untuk mulai mencatat."
                >
                    <Button icon={Plus} onClick={() => setFormKategori("new")}>
                        Buat kategori pertama
                    </Button>
                </EmptyState>
            );
        }

        return (
            <EmptyState
                icon={FolderPlus}
                title={terpilih === "tanpa" ? "Tidak ada kategori tanpa folder" : "Folder ini masih kosong"}
                description={
                    terpilih === "tanpa"
                        ? "Semua kategorimu sudah berada di dalam folder."
                        : "Tambahkan kategori ke folder ini, atau pindahkan kategori lain lewat menu Edit pada kartunya."
                }
            >
                <Button icon={Plus} onClick={() => setFormKategori("new")}>
                    Tambah kategori
                </Button>
            </EmptyState>
        );
    }

    return (
        <div className="grid gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <PanelFolder
                daftarFolder={folderPanel}
                jumlahSemua={daftarKategori.length}
                jumlahTanpaFolder={jumlahTanpaFolder}
                terpilih={terpilih}
                onPilih={pilihFolder}
                onFolderBaru={() => setFormFolder("new")}
            />

            <div className="min-w-0 space-y-5">
                <Card className="flex flex-wrap items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                        <IkonJudul className="size-7" />
                    </span>

                    <div className="min-w-0 flex-1">
                        <h2 className="truncate text-2xl font-semibold" title={judul}>
                            {judul}
                        </h2>
                        <p className="mt-1 text-sm text-ink-soft">
                            {ringkasan.jumlahKategori} kategori · {ringkasan.totalTugas} tugas · {ringkasan.belumSelesai} belum
                            selesai
                        </p>
                    </div>

                    <Button icon={Plus} onClick={() => setFormKategori("new")}>
                        Tambah kategori
                    </Button>

                    {folderAktif && (
                        <ActionMenu
                            label={`Menu folder ${folderAktif.nama}`}
                            items={[
                                {
                                    label: folderAktif.disematkan ? "Lepas sematan" : "Sematkan",
                                    icon: folderAktif.disematkan ? PinOff : Pin,
                                    onClick: () => handleSematkan(folderAktif),
                                },
                                { label: "Ubah nama", icon: Pencil, onClick: () => setFormFolder(folderAktif) },
                                { label: "Hapus folder", icon: Trash2, onClick: () => setFolderDihapus(folderAktif), danger: true },
                            ]}
                        />
                    )}
                </Card>

                {kategoriTampil.length > 0 && (
                    <div className="flex items-center justify-between gap-3">
                        <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-soft">
                            <Checkbox
                                checked={idDipilih.length === kategoriTampil.length}
                                indeterminate={idDipilih.length > 0 && idDipilih.length < kategoriTampil.length}
                                onChange={handlePilihSemua}
                                label="Pilih semua kategori"
                            />
                            Pilih semua
                        </label>

                        <MenuUrutkan pilihan={PILIHAN_URUTAN} urutan={urutan} onUbah={ubahUrutan} />
                    </div>
                )}

                {renderIsiKanan()}

                {idDipilih.length > 0 && (
                    <BarAksiMassal
                        teks={`${idDipilih.length} kategori dipilih`}
                        onBatal={() => setPilihan({ konteks: null, ids: [] })}
                    >
                        <Button variant="secondary" size="sm" icon={FileDown} loading={mengunduh} onClick={handleUnduhPdf}>
                            Unduh PDF
                        </Button>
                        <Button variant="secondary" size="sm" icon={FolderInput} onClick={() => setPindahTerbuka(true)}>
                            Pindahkan
                        </Button>
                        <Button variant="danger" size="sm" icon={Trash2} onClick={() => setHapusMassalTerbuka(true)}>
                            Hapus
                        </Button>
                    </BarAksiMassal>
                )}
            </div>

            <Modal
                open={formKategori !== null}
                onClose={() => setFormKategori(null)}
                title={isEditingKategori ? "Edit kategori" : "Tambah kategori"}
            >
                {formKategori !== null && (
                    <FormKategori
                        kategori={isEditingKategori ? formKategori : null}
                        daftarFolder={daftarFolder}
                        idFolderAwal={idFolderAwal}
                        onSaved={handleKategoriSaved}
                        onCancel={() => setFormKategori(null)}
                    />
                )}
            </Modal>

            <Modal
                open={formFolder !== null}
                onClose={() => setFormFolder(null)}
                title={isEditingFolder ? "Ubah nama folder" : "Folder baru"}
            >
                {formFolder !== null && (
                    <FormFolder
                        folder={isEditingFolder ? formFolder : null}
                        onSaved={handleFolderSaved}
                        onCancel={() => setFormFolder(null)}
                    />
                )}
            </Modal>

            <Modal open={pindahTerbuka} onClose={() => setPindahTerbuka(false)} title="Pindahkan kategori">
                {pindahTerbuka && (
                    <FormPindahKategori
                        jumlah={idDipilih.length}
                        daftarFolder={daftarFolder}
                        memproses={memproses}
                        onPindah={(idFolder) =>
                            jalankanAksiMassal("PATCH", { ids: idDipilih, id_folder: idFolder }, () => setPindahTerbuka(false))
                        }
                        onCancel={() => setPindahTerbuka(false)}
                    />
                )}
            </Modal>

            <ConfirmDialog
                open={hapusMassalTerbuka}
                title="Hapus kategori terpilih?"
                message={`${kategoriDipilih.length} kategori beserta ${kategoriDipilih.reduce((total, kategori) => total + kategori.total, 0)} tugas di dalamnya akan dipindahkan ke sampah. Kamu masih bisa memulihkannya dari halaman Sampah.`}
                loading={memproses}
                onConfirm={() => jalankanAksiMassal("DELETE", { ids: idDipilih }, () => setHapusMassalTerbuka(false))}
                onCancel={() => setHapusMassalTerbuka(false)}
            />

            <ConfirmDialog
                open={kategoriDihapus !== null}
                title="Hapus kategori?"
                message={
                    kategoriDihapus
                        ? `Kategori "${kategoriDihapus.nama}" beserta ${kategoriDihapus.total} tugas di dalamnya akan dipindahkan ke sampah. Kamu masih bisa memulihkannya dari halaman Sampah.`
                        : ""
                }
                loading={deleting}
                onConfirm={handleHapusKategori}
                onCancel={() => setKategoriDihapus(null)}
            />

            <ConfirmDialog
                open={folderDihapus !== null}
                title="Hapus folder?"
                message={
                    folderDihapus
                        ? `Folder "${folderDihapus.nama}" akan dihapus. ${folderDihapus.jumlahKategori} kategori di dalamnya beserta semua tugasnya dipindahkan ke sampah. Kategori bisa dipulihkan dari halaman Sampah, dan foldernya dibuat ulang otomatis jika sudah tidak ada.`
                        : ""
                }
                confirmLabel="Hapus folder"
                loading={deleting}
                onConfirm={handleHapusFolder}
                onCancel={() => setFolderDihapus(null)}
            />
        </div>
    );
}