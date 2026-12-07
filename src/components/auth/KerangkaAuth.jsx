import Image from "next/image";
import { CalendarClock, CircleCheck, ClipboardCheck, Loader } from "lucide-react";

// Kerangka halaman login dan register:
// panel hijau di kiri (hanya di layar lebar) dan formulir di kanan.
// Logo diambil dari folder /public.

// Logo lengkap (ikon + tulisan). Rasio gambarnya 228 x 64.
// Latar terang memakai worklog-logo.svg, latar hijau memakai worklog-logo-putih.svg.
function Logo({ className, putih = false }) {
    const sumber = putih ? "/worklog-logo-putih.svg" : "/worklog-logo.svg";

    return <Image src={sumber} alt="WorkLog" width={228} height={64} priority className={className} />;
}

// Contoh kartu tugas, hanya hiasan agar panel kiri tidak kosong.
const CONTOH_TUGAS = [
    { judul: "Laporan Basis Data", keterangan: "Deadline besok", Ikon: CalendarClock, lencana: "bg-sun-soft text-status-proses" },
    { judul: "Revisi Proposal", keterangan: "Sedang diproses", Ikon: Loader, lencana: "bg-coral-soft text-status-terlambat" },
    { judul: "Rangkuman Bab 4", keterangan: "Selesai", Ikon: CircleCheck, lencana: "bg-brand-50 text-brand-600" },
];

export default function KerangkaAuth({ judul, subjudul, children }) {
    return (
        <main className="flex min-h-screen items-center justify-center p-4 sm:p-8">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-paper shadow-card md:min-h-[34rem] md:grid-cols-2">
                {/* Panel kiri */}
                <section className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-brand-600 p-12 text-white md:flex">
                    <span className="absolute -top-16 -right-16 size-56 rounded-full bg-sun/90" />
                    <ClipboardCheck className="absolute top-7 right-7 size-12 -rotate-12 text-brand-900/80" />
                    <span className="absolute -bottom-20 -left-10 size-48 rounded-full bg-coral/80" />

                    <Logo putih className="relative h-10 w-auto self-start" />

                    <div className="relative">
                        <h2 className="text-4xl leading-tight font-semibold">
                            Semua tugasmu, rapi di satu tempat.
                        </h2>
                        <p className="mt-4 max-w-sm text-brand-100">
                            Kelompokkan tugas per kategori, pantau kemajuannya, dan jangan lewatkan deadline.
                        </p>
                    </div>

                    <ul className="relative space-y-3">
                        {CONTOH_TUGAS.map((tugas) => (
                            <li
                                key={tugas.judul}
                                className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 text-ink"
                            >
                                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tugas.lencana}`}>
                                    <tugas.Ikon className="size-5" />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold">{tugas.judul}</p>
                                    <p className="text-xs text-ink-soft">{tugas.keterangan}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Panel kanan: formulir */}
                <section className="flex flex-col justify-center p-8 sm:p-12">
                    <div className="mb-8 md:hidden">
                        <Logo className="h-9 w-auto" />
                    </div>

                    <h1 className="text-3xl font-semibold text-brand-900">{judul}</h1>
                    <p className="mt-2 text-ink-soft">{subjudul}</p>

                    <div className="mt-8">{children}</div>
                </section>
            </div>
        </main>
    );
}