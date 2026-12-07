import { Outfit, Figtree } from "next/font/google";
import "./globals.css";

const fontJudul = Outfit({
    subsets: ["latin"],
    variable: "--font-outfit",
});

const fontIsi = Figtree({
    subsets: ["latin"],
    variable: "--font-figtree",
});

export const metadata = {
    title: "WorkLog",
    description: "Catat tugas per kategori, pantau kemajuan, dan jangan lewatkan deadline.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="id" className={`${fontJudul.variable} ${fontIsi.variable}`}>
            <body>{children}</body>
        </html>
    );
}