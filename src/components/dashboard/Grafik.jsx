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
// data: [{ label, jumlah, fill }], onPilih(indeks): dipanggil saat batang diklik.
export function GrafikBatang({ data, warnaTeks, onPilih }) {
    const gayaTeks = { fontSize: 12, fill: warnaTeks };

    const tanganiKlikChart = (state) => {
        if (!state) return;

        // Kompatibel lintas versi Recharts: cari index dari activeTooltipIndex / activeIndex / activeLabel
        const rawIndex =
            typeof state.activeTooltipIndex === "number"
                ? state.activeTooltipIndex
                : typeof state.activeIndex === "number"
                  ? state.activeIndex
                  : data.findIndex((item) => item.label === state.activeLabel);

        if (rawIndex >= 0 && rawIndex < data.length) {
            onPilih(rawIndex);
        }
    };

    return (
        <div className="h-48 w-full [&_.recharts-surface]:cursor-pointer [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none [&_*:focus]:outline-none">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 20, right: 0, bottom: 0, left: 0 }}
                    style={{ outline: "none" }}
                    onClick={tanganiKlikChart}
                    className="cursor-pointer"
                >
                    <XAxis dataKey="label" tick={gayaTeks} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <Tooltip contentStyle={GAYA_TOOLTIP} cursor={{ fill: warnaTeks, fillOpacity: 0.08 }} />
                    <Bar
                        dataKey="jumlah"
                        name="Tugas"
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