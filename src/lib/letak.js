// Letak ditulis "Folder / Kategori". Bagian yang tidak ada (misalnya tanpa folder) dilewati.
export function formatLetak(...bagian) {
    return bagian.filter(Boolean).join(" / ");
}
