// Sama dengan nilai yang diterima tabel program_kerja
export const STATUS = { draft: "Draft", aktif: "Aktif", selesai: "Selesai", dibatalkan: "Dibatalkan" } as const;
export const labelStatus = (status: string | null) => STATUS[status as keyof typeof STATUS] ?? status ?? "-";

/** Waktu dari database menjadi isian datetime-local dalam WIB. */
export const keIsianWib = (iso: string) =>
  new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(iso)).replace(" ", "T");

export const dariIsianWib = (isian: string) => new Date(`${isian}:00+07:00`).toISOString();

export const formatWaktuWib = (iso: string) =>
  `${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date(iso))} WIB`;
