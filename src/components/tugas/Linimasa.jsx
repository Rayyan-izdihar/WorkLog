import { formatTanggal, formatWaktu } from "@/lib/format";

// Judul linimasa. selisih: deadline dikurangi tanggal acuan (tanggal selesai atau hari ini), dalam hari.
function getJudul(selesai, selisih) {
    if (selesai) {
        if (selisih > 0) {
            return `Selesai ${selisih} hari sebelum deadline`;
        }

        return selisih === 0 ? "Selesai tepat waktu" : `Selesai, terlambat ${-selisih} hari`;
    }

    if (selisih > 0) {
        return `Sisa ${selisih} hari`;
    }

    return selisih === 0 ? "Deadline hari ini" : `Terlambat ${-selisih} hari`;
}

// Linimasa tugas: Dibuat, Diselesaikan, dan Deadline.
// Jika terlambat, Deadline diletakkan sebelum Diselesaikan agar urutan waktunya sesuai.
export default function Linimasa({ tugas }) {
    const selesai = tugas.status === "Selesai";
    const selisih = selesai ? tugas.selisih_selesai : tugas.sisa_hari;
    const terlambat = selisih < 0;

    const dibuat = { label: "Dibuat", waktu: formatWaktu(tugas.dibuat_pada), terisi: true };
    const diselesaikan = {
        label: "Diselesaikan",
        waktu: selesai ? formatWaktu(tugas.selesai_pada) : "Belum selesai",
        terisi: selesai,
    };
    // Titik Deadline terisi jika deadline sudah tercapai (hari-H atau lewat).
    const deadline = {
        label: "Deadline",
        waktu: formatTanggal(tugas.deadline),
        terisi: selisih <= 0,
        terlambat,
    };

    const titik = terlambat ? [dibuat, deadline, diselesaikan] : [dibuat, diselesaikan, deadline];

    return (
        <section className="rounded-2xl bg-mist p-4 sm:p-5">
            <h3 className={`font-semibold ${terlambat ? "text-status-terlambat" : ""}`}>{getJudul(selesai, selisih)}</h3>

            <ol className="mt-4 grid grid-cols-3">
                {titik.map((item, indeks) => {
                    const berikutnya = titik[indeks + 1];
                    const warna = item.terlambat ? "border-status-terlambat" : "border-brand-600";
                    const isi = item.terisi ? (item.terlambat ? "bg-status-terlambat" : "bg-brand-600") : "bg-paper";

                    return (
                        <li key={item.label} className="relative pr-2">
                            {berikutnya && (
                                <span
                                    aria-hidden="true"
                                    className={`absolute top-[0.4375rem] right-0 left-4 h-0.5 ${
                                        selesai || berikutnya.terisi ? "bg-brand-600" : "bg-line"
                                    }`}
                                />
                            )}

                            <span aria-hidden="true" className={`block size-4 rounded-full border-2 ${warna} ${isi}`} />
                            <span className="mt-2 block text-sm font-semibold break-words">{item.label}</span>
                            <span className="block text-xs text-ink-soft">{item.waktu}</span>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}