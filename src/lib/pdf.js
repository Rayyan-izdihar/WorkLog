import { jsPDF } from "jspdf";
import * as modulAutoTable from "jspdf-autotable";
import { formatTanggal } from "@/lib/format";

// Cara ekspor jspdf-autotable berbeda antar versi (default atau bernama), jadi dua-duanya didukung.
const autoTable = modulAutoTable.default ?? modulAutoTable.autoTable;

const MARGIN = 14;
const MARGIN_ATAS_BAWAH = 20;
const WARNA_BRAND = [15, 118, 110];

// Font bawaan PDF hanya mendukung huruf Latin. Karakter lain (misalnya emoji) dibuang supaya tidak jadi simbol aneh.
function bersihkan(teks) {
    return String(teks ?? "")
        .replace(/[^\u0020-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, "")
        .trim();
}

// Pindah ke halaman baru jika sisa ruang di bawah y kurang dari yang dibutuhkan (mm).
function pastikanRuang(doc, y, dibutuhkan) {
    if (y + dibutuhkan > doc.internal.pageSize.getHeight() - MARGIN_ATAS_BAWAH) {
        doc.addPage();

        return MARGIN_ATAS_BAWAH;
    }

    return y;
}

// Membuat dan mengunduh PDF rincian tugas belum selesai.
// data: { pengguna, hariIni, bagian: [{ folder, kategori: [{ nama, tugas: [{ judul, deadline, prioritas, level, status }] }] }] }
// Susunan: folder (ditulis sekali) > kategori bernomor > tabel tugas. folder null = "Tanpa folder".
export function buatPdfTugas(data) {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const lebarHalaman = doc.internal.pageSize.getWidth();
    const tinggiHalaman = doc.internal.pageSize.getHeight();
    let y = MARGIN_ATAS_BAWAH;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Rincian Tugas Belum Selesai", MARGIN, y);
    y += 2;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.text(`${bersihkan(data.pengguna)}`, MARGIN, y + 7);
    doc.text(`Tanggal cetak: ${formatTanggal(data.hariIni)}`, lebarHalaman - MARGIN, y + 7, { align: "right"});
    doc.setTextColor(0);
    y += 20;

    for (const bagian of data.bagian) {
        y = pastikanRuang(doc, y, 40);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.text(bersihkan(bagian.folder ?? "Tanpa folder"), MARGIN, y);

        doc.setDrawColor(...WARNA_BRAND);
        doc.setLineWidth(0.6);
        doc.line(MARGIN, y + 2, lebarHalaman - MARGIN, y + 2);
        y += 9;

        bagian.kategori.forEach((kategori, indeks) => {
            y = pastikanRuang(doc, y, 30);

            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text(`${indeks + 1}. ${bersihkan(kategori.nama)}`, MARGIN, y);

            // Kategori tanpa tugas tetap tampil, dengan satu baris keterangan.
            const isiTabel =
                kategori.tugas.length > 0
                    ? kategori.tugas.map((tugas, nomor) => [
                          nomor + 1,
                          bersihkan(tugas.judul),
                          formatTanggal(tugas.deadline),
                          tugas.prioritas,
                          tugas.level ?? "-",
                          tugas.status,
                      ])
                    : [[{ content: "Tidak ada tugas yang belum selesai", colSpan: 6, styles: { textColor: [100, 100, 100] } }]];

            let akhirY = y;

            autoTable(doc, {
                startY: y + 3,
                head: [["No", "Judul Tugas", "Deadline", "Prioritas", "Level", "Status"]],
                body: isiTabel,
                theme: "grid",
                margin: { left: MARGIN, right: MARGIN, top: MARGIN_ATAS_BAWAH, bottom: MARGIN_ATAS_BAWAH },
                styles: {
                    font: "helvetica",
                    fontSize: 10,
                    halign: "center",
                    valign: "middle",
                    textColor: 0,
                    lineColor: 0,
                    lineWidth: 0.2,
                    cellPadding: 2.5,
                },
                headStyles: { fillColor: WARNA_BRAND, textColor: 255, fontStyle: "bold", halign: "center" },
                columnStyles: { 0: { cellWidth: 12 }, 1: { halign: "left"}, 2: { cellWidth: 30 }, 3: { cellWidth: 22 }, 4: { cellWidth: 20 }, 5: { cellWidth: 22 } },
                didDrawPage: (hook) => {
                    akhirY = hook.cursor.y;
                },
            });

            y = (doc.lastAutoTable?.finalY ?? akhirY) + 9;
        });
    }

    const jumlahHalaman = doc.getNumberOfPages();

    for (let halaman = 1; halaman <= jumlahHalaman; halaman++) {
        doc.setPage(halaman);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(120);
        doc.text(`Halaman ${halaman} dari ${jumlahHalaman}`, lebarHalaman / 2, tinggiHalaman - 10, { align: "center" });
    }

    doc.save(`Tugas_${data.hariIni}.pdf`);
}