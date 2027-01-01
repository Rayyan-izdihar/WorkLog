"use client";

import { Bar, BarChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

const GAYA_TOOLTIP = { borderRadius: 12, border: "1px solid var(--color-line)", fontSize: 13, color: "var(--color-ink)" };

const WARNA_STATUS = {
    Belum: "var(--color-status-belum)",
    Proses: "var(--color-coral)",
    Selesai: "var(--color-brand-900)",
};

// Donat komposisi status, dengan persentase selesai di tengah.
export function DonatStatus({ data, persenSelesai }) {
    const isi = data.map((item) => ({ ...item, fill: WARNA_STATUS[item.nama] }));

    return (
        <div className="relative h-48 w-full [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none [&_*:focus]:outline-none">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={isi} dataKey="jumlah" nameKey="nama" innerRadius={62} outerRadius={88} stroke="none" />
                    <Tooltip contentStyle={GAYA_TOOLTIP} wrapperStyle={{ zIndex: 10 }} />
                </PieChart>
            </ResponsiveContainer>

            <span className="pointer-events-none absolute inset-0 grid place-content-center text-4xl font-bold">
                {persenSelesai}%
            </span>
        </div>
    );
}

// Grafik batang yang bisa diklik.
// data: [{ label, jumlah, fill }], onPilih(indeks): opsional, dipanggil saat batang diklik.
// nama: sebutan nilai di tooltip.
export function GrafikBatang({ data, warnaTeks, onPilih, nama = "Tugas" }) {
    const gayaTeks = { fontSize: 12, fill: warnaTeks };

    const tanganiKlikChart = (state) => {
        if (!onPilih || state?.activeTooltipIndex == null) return;

        const indeks = Number(state.activeTooltipIndex);

        // kolom dengan 0 tugas tidak membuka panel
        if (data[indeks]?.jumlah > 0) {
            onPilih(indeks);
        }
    };

    return (
        <div className={`h-full w-full ${onPilih ? "[&_.recharts-surface]:cursor-pointer" : ""} [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none [&_*:focus]:outline-none`}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 20, right: 0, bottom: 0, left: 0 }}
                    style={{ outline: "none" }}
                    onClick={tanganiKlikChart}
                >
                    <XAxis dataKey="label" tick={gayaTeks} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <Tooltip contentStyle={GAYA_TOOLTIP} cursor={{ fill: warnaTeks, fillOpacity: 0.08, stroke: "none" }} />
                    <Bar
                        dataKey="jumlah"
                        name={nama}
                        radius={[8, 8, 0, 0]}
                        maxBarSize={40}
                        minPointSize={4}
                        activeBar={false}
                        label={{ position: "top", ...gayaTeks, fontWeight: 600 }}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
