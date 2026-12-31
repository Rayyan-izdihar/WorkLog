import Card from "@/components/Card";

// Satu angka ringkasan di dashboard admin.
export default function KartuAngka({ icon: Icon, judul, angka, keterangan, warna, className }) {
    return (
        <Card warna={warna} className={className}>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Icon className="size-5" aria-hidden="true" />
                {judul}
            </h2>
            <p className="mt-4 text-5xl font-bold text-brand-700">{angka}</p>
            <div className="mt-2 text-sm text-ink-soft">{keterangan}</div>
        </Card>
    );
}
