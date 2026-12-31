import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";

const GAYA = "text-brand-100 hover:text-white hover:underline";

function Kolom({ judul, tautan }) {
    return (
        <div>
            <h2 className="font-semibold text-white">{judul}</h2>
            <ul className="mt-3 space-y-2">
                {tautan.map(([href, label]) => (
                    <li key={label}>
                        <Link href={href} className={GAYA}>{label}</Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Footer({ dashboard }) {
    const akun = dashboard
        ? [[dashboard, "Buka dashboard"]]
        : [["/login", "Masuk"], ["/register", "Daftar"]];

    return (
        <footer id="kontak" className="bg-brand-900 text-sm text-brand-100">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1.5fr]">
                <div>
                    <p className="flex items-center gap-2 font-heading text-xl font-bold text-white">
                        <Image src="/worklog-mark.svg" alt="" width={32} height={32} />
                        WorkLog
                    </p>
                    <p className="mt-3 max-w-xs">Pencatat tugas untuk mahasiswa dan pekerja, dari folder sampai deadline.</p>
                </div>

                <Kolom judul="Jelajahi" tautan={[["#tentang", "Tentang"], ["#fitur", "Fitur"], ["#urutan", "Urutan pengerjaan"], ["#tanya-jawab", "Tanya jawab"]]} />
                <Kolom judul="Akun" tautan={akun} />

                <div>
                    <h2 className="font-semibold text-white">Hubungi kami</h2>
                    <p className="mt-3">Ada pertanyaan, saran, atau menemukan kendala?</p>
                    <a href={`mailto:worklog.website@gmail.com`} className={`mt-3 inline-flex items-center gap-2 break-all ${GAYA}`}>
                        <Mail className="size-4 shrink-0" aria-hidden="true" />
                        worklog.website@gmail.com
                    </a>
                </div>
            </div>

            <p className="border-t border-white/10 py-5 text-center text-brand-200">© {new Date().getFullYear()} WorkLog</p>
        </footer>
    );
}