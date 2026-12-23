"use client";

import DaftarAdmin from "@/components/admin/DaftarAdmin";
import { formatTanggal, infoPdf } from "@/components/guidebook/format";
import type { SavedGuidebook } from "@/components/guidebook/GuidebookForm";
import { HALAMAN_PUBLIK_TAYANG } from "@/components/guidebook/tayang";
import { supabase } from "@/src/lib/supabase";

const hapusBerkas = async ({ pdf_path }: SavedGuidebook) => {
  const { error } = await supabase.storage.from("guidebook-pdf").remove([pdf_path]);
  return error ? `file PDF-nya masih tersimpan: ${error.message}` : "";
};

export default function AdminGuidebookPage() {
  return (
    <DaftarAdmin<SavedGuidebook>
      nama="Guidebook"
      basis="/admin/guidebook"
      tabel="guidebook"
      urut={["tanggal", "created_at"]}
      keterangan={HALAMAN_PUBLIK_TAYANG ? undefined : "Halaman Guidebook untuk pengunjung belum ditayangkan. Isi yang disimpan di sini akan muncul setelah halamannya tayang."}
      hapusBerkas={hapusBerkas}
      kartu={(b) => ({
        judul: b.judul,
        info: `${formatTanggal(b.tanggal)} • ${infoPdf(b)}`,
        isi: b.deskripsi,
        ...(HALAMAN_PUBLIK_TAYANG ? { lihat: `/guidebook/${b.slug}` } : { lihat: b.pdf_url, labelLihat: "Buka PDF" }),
      })}
    />
  );
}
