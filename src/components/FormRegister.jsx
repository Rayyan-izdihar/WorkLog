"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, LoaderCircle, Mail, User, UserPlus } from "lucide-react";
import KolomIsian from "@/components/KolomIsian";
import KotakPesan from "@/components/KotakPesan";

export default function FormRegister() {
    const router = useRouter();
    const [nama, setNama] = useState("");
    const [email, setEmail] = useState("");
    const [kataSandi, setKataSandi] = useState("");
    const [galat, setGalat] = useState("");
    const [memuat, setMemuat] = useState(false);

    async function kirim(e) {
        e.preventDefault();
        setGalat("");
        setMemuat(true);

        try {
            const respons = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nama, email, kataSandi }),
            });
            const data = await respons.json();

            if (!respons.ok) {
                setGalat(data.pesan);
                return;
            }

            // Berhasil: kirim ke halaman login dengan pesan sukses.
            router.push("/login?pesan=terdaftar");
        } catch {
            setGalat("Tidak dapat terhubung ke server");
        } finally {
            setMemuat(false);
        }
    }

    return (
        <form onSubmit={kirim} className="space-y-5">
            <KotakPesan jenis="galat" teks={galat} />

            <KolomIsian
                label="Nama"
                nama="nama"
                nilai={nama}
                saatBerubah={setNama}
                placeholder="Nama lengkap"
                autoComplete="name"
                ikon={User}
            />

            <KolomIsian
                label="Email"
                nama="email"
                jenis="email"
                nilai={email}
                saatBerubah={setEmail}
                placeholder="nama@gmail.com"
                autoComplete="email"
                ikon={Mail}
            />

            <KolomIsian
                label="Password"
                nama="kataSandi"
                jenis="password"
                nilai={kataSandi}
                saatBerubah={setKataSandi}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                ikon={Lock}
            />

            <button
                type="submit"
                disabled={memuat}
                className="flex w-full items-center justify-center gap-2 rounded-control bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
                {memuat ? <LoaderCircle className="size-5 animate-spin" /> : <UserPlus className="size-5" />}
                {memuat ? "Membuat akun..." : "Daftar"}
            </button>

            <p className="text-center text-sm text-ink-soft">
                Sudah punya akun?{" "}
                <Link href="/login" className="font-semibold text-brand-600 hover:underline">
                    Masuk
                </Link>
            </p>

            <p className="text-center text-sm">
                <Link href="/" className="inline-flex items-center gap-1.5 text-ink-soft hover:text-brand-600 hover:underline">
                    <ArrowLeft className="size-4" />
                    Kembali ke beranda
                </Link>
            </p>
        </form>
    );
}