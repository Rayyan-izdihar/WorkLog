import Link from "next/link";
import { ChevronRight } from "lucide-react";

// Jejak navigasi (breadcrumb), misalnya: Semua kategori > Pekerjaan Freelance > Merevisi desain.
// items: [{ label, href }]. Item TERAKHIR adalah halaman saat ini: tampil tebal, tidak bisa diklik,
// dan dipotong "..." kalau terlalu panjang (nama lengkap tetap muncul saat kursor diarahkan).
export default function Breadcrumb({ items }) {
    return (
        <nav aria-label="Jejak navigasi">
            <ol className="flex flex-wrap items-center gap-1 text-sm">
                {items.map((item, index) => {
                    const terakhir = index === items.length - 1;

                    return (
                        <li key={index} className="flex min-w-0 items-center gap-1">
                            {index > 0 && <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-ink-soft/60" />}

                            {terakhir ? (
                                <span
                                    aria-current="page"
                                    title={item.label}
                                    className="max-w-[14rem] truncate px-1.5 py-1 font-semibold text-ink sm:max-w-sm md:max-w-md"
                                >
                                    {item.label}
                                </span>
                            ) : (
                                <Link
                                    href={item.href}
                                    title={item.label}
                                    className="max-w-[10rem] truncate rounded-lg px-1.5 py-1 font-medium text-ink-soft transition-colors hover:bg-mint hover:text-brand-600 sm:max-w-xs"
                                >
                                    {item.label}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}