// Urusan peran. Aman diimpor di browser, server, maupun proxy.
export const LABEL_PERAN = { superadmin: "Super admin", admin: "Admin", user: "User" };

export function adalahAdmin(peran) {
    return peran === "admin" || peran === "superadmin";
}

export function alamatBeranda(peran) {
    return adalahAdmin(peran) ? "/admin" : "/dashboard";
}

// Peran yang akunnya boleh ditambah, dilihat, dan diaktifkan/nonaktifkan oleh pelaku.
export function peranYangDikelola(peranPelaku) {
    return peranPelaku === "superadmin" ? ["admin", "user"] : ["user"];
}
