import { supabase } from "@/src/lib/supabase";

export const BUCKET_PROGRAM = "program-images";
export const MB = 1024 * 1024;

export const slugify = (text: string) =>
  text.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "berkas";

/** Nama berkas di dalam bucket program-images, atau null kalau URL-nya bukan dari sana. */
export function pathProgram(url: string) {
  const path = url.split(`/storage/v1/object/public/${BUCKET_PROGRAM}/`)[1]?.split("?")[0];
  try {
    return path ? decodeURIComponent(path) : null;
  } catch {
    return null;
  }
}

/** Menghapus berkas lama, kecuali yang masih dipakai data lain. Mengembalikan pesan kalau gagal. */
export async function hapusBerkasProgram(urls: (string | null | undefined)[]) {
  const paths = urls.map((u) => (u ? pathProgram(u) : null)).filter((p): p is string => Boolean(p));
  if (!paths.length) return "";

  const [program, laporan] = await Promise.all([
    supabase.from("program_kerja").select("image_url,dokumentasi"),
    supabase.from("laporan").select("pdf_url"),
  ]);
  if (program.error || laporan.error) return "berkas lamanya masih tersimpan.";

  const dipakai = new Set(
    [...program.data.flatMap((p) => [p.image_url, ...(p.dokumentasi ?? [])]), ...laporan.data.map((l) => l.pdf_url)].map(
      (u) => u && pathProgram(u),
    ),
  );
  const hapus = paths.filter((p) => !dipakai.has(p));
  if (!hapus.length) return "";
  const { error } = await supabase.storage.from(BUCKET_PROGRAM).remove(hapus);
  return error ? `berkas lamanya masih tersimpan: ${error.message}` : "";
}
