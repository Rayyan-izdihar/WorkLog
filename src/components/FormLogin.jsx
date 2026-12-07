"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";

// pesanAwal: { jenis, teks } dari halaman login (misalnya setelah daftar berhasil).
export default function FormLogin({ pesanAwal }) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [kataSandi, setKataSandi] = useState("");
    const [galat, setGalat] = useState("");
    const [memuat, setMemuat] = useState(false);

    async function kirim(e) {
        e.preventDefault();
        setGalat("");
        setMemuat(true);

        try {
            const respons = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, kataSandi }),
            });
            const data = await respons.json();

            if (!respons.ok) {
                setGalat(data.pesan);
                return;
            }

            // Berhasil: pindah ke halaman sesuai role (dari server).
            router.push(data.arah);
            router.refresh();
        } catch {
            setGalat("Tidak dapat terhubung ke server");
        } finally {
            setMemuat(false);
        }
    }

    return (
        <form onSubmit={kirim} className="space-y-5">
            {pesanAwal && !galat && <KotakPesan jenis={pesanAwal.jenis} teks={pesanAwal.teks} />}
            <KotakPesan jenis="galat" teks={galat} />

            <KolomIsian
                label="Email"
                nama="email"
                jenis="email"
                nilai={email}
                saatBerubah={setEmail}
                placeholder="nama@gmail.com"
                autoComplete="email"
            />

            <KolomIsian
                label="Password"
                nama="kataSandi"
                jenis="password"
                nilai={kataSandi}
                saatBerubah={setKataSandi}
                placeholder="Masukkan password"
                autoComplete="current-password"
            />

            <button
                type="submit"
                disabled={memuat}
                className="w-full rounded-control bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
                {memuat ? "Memeriksa..." : "Masuk"}
            </button>

            <p className="text-center text-sm text-ink-soft">
                Belum punya akun?{" "}
                <Link href="/register" className="font-semibold text-brand-600 hover:underline">
                    Daftar
                </Link>
            </p>

            <p className="text-center text-sm">
                <Link href="/" className="text-ink-soft hover:text-brand-600 hover:underline">
                    Kembali ke beranda
                </Link>
            </p>
        </form>
    );
}