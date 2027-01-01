import Link from "next/link";
import Card from "@/components/Card";

// Satu angka ringkasan di dashboard admin. href: halaman yang dibuka saat diklik.
export default function KartuAngka({ icon: Icon, judul, angka, keterangan, href, warna }) {
    const kartu = (
        <Card warna={warna} jarak="p-5" className="h-full transition-transform group-hover:-translate-y-0.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {judul}
            </h3>
            <p className="mt-3 text-4xl font-bold">{angka}</p>
            <p className="mt-1 text-sm opacity-80">{keterangan}</p>
        </Card>
    );

    return href ? (
        <Link href={href} className="group block">
            {kartu}
        </Link>
    ) : (
        kartu
    );
}
