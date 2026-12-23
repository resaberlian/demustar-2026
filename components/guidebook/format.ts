import { formatTanggal, formatUkuran } from "@/components/admin/format";

export interface Guidebook {
  id: number;
  slug: string;
  judul: string;
  deskripsi: string;
  tanggal: string;
  pdf_url: string;
  jumlah_halaman: number | null;
  ukuran_bytes: number | null;
  contoh?: boolean;
}

export { formatTanggal, formatUkuran };

export const infoPdf = (b: Pick<Guidebook, "jumlah_halaman" | "ukuran_bytes">) =>
  ["PDF", b.jumlah_halaman && `${b.jumlah_halaman} halaman`, b.ukuran_bytes && formatUkuran(b.ukuran_bytes)]
    .filter(Boolean)
    .join(", ");

// Berkas di Supabase beda domain, jadi atribut download saja tidak cukup
export const linkUnduh = (b: Pick<Guidebook, "pdf_url" | "slug">) =>
  b.pdf_url.startsWith("http") ? `${b.pdf_url}?download=${b.slug}.pdf` : b.pdf_url;
