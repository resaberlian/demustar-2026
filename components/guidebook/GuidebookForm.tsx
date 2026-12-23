"use client";

import { useState } from "react";
import { slugify } from "@/components/admin/berkas";
import FormAdmin, { field, Isian, LihatDiWebsite, Rincian } from "@/components/admin/FormAdmin";
import PilihPdf, { usePdf } from "@/components/admin/PilihPdf";
import { pastikanBerubah, useSimpan } from "@/components/admin/useSimpan";
import { supabase } from "@/src/lib/supabase";
import BookCover from "./BookCover";
import { formatTanggal, formatUkuran, infoPdf, type Guidebook } from "./format";
import { HALAMAN_PUBLIK_TAYANG } from "./tayang";

export type SavedGuidebook = Guidebook & { pdf_path: string };

const BUCKET = "guidebook-pdf";
const hariIni = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

export default function GuidebookForm({ book }: { book?: SavedGuidebook }) {
  const status = useSimpan("/admin/guidebook");
  const [judul, setJudul] = useState(book?.judul ?? "");
  const [deskripsi, setDeskripsi] = useState(book?.deskripsi ?? "");
  const pdf = usePdf(status.setError, Boolean(book));
  const { file } = pdf;
  const berubah = judul !== (book?.judul ?? "") || deskripsi !== (book?.deskripsi ?? "") || file !== null;

  const handleSubmit = () => {
    if (!judul.trim() || !deskripsi.trim()) return status.setError("Judul dan deskripsi harus diisi.");
    if (pdf.memeriksa()) return status.setError("PDF masih diperiksa. Coba simpan lagi.");
    if (!file && !book) return status.setError("Pilih file PDF terlebih dahulu.");
    if (!berubah) return status.keDaftar();

    return status.simpan(file ? 1 : 0, async (unggah) => {
      const isi: Record<string, unknown> = { judul: judul.trim(), deskripsi: deskripsi.trim() };
      if (file) {
        const pdf_path = `${Date.now()}-${slugify(judul).slice(0, 80)}.pdf`;
        const jumlah_halaman = await pdf.hitung();
        Object.assign(isi, { pdf_path, pdf_url: await unggah(BUCKET, pdf_path, file), ukuran_bytes: file.size, jumlah_halaman });
      }

      if (book) {
        // Slug sengaja tidak ikut berubah, supaya tautan yang sudah dibagikan tetap jalan
        pastikanBerubah(
          await supabase.from("guidebook").update({ ...isi, updated_at: new Date().toISOString() }).eq("id", book.id).select("id"),
        );
        return { bersihkan: async () => file && supabase.storage.from(BUCKET).remove([book.pdf_path]) };
      }

      const slug = slugify(judul);
      let { error } = await supabase.from("guidebook").insert({ ...isi, tanggal: hariIni(), slug });
      if (error?.code === "23505") {
        // Judul yang sama sudah ada
        ({ error } = await supabase.from("guidebook").insert({ ...isi, tanggal: hariIni(), slug: `${slug}-${Date.now()}` }));
      }
      if (error) throw error;
    });
  };

  return (
    <FormAdmin
      nama="Guidebook"
      basis="/admin/guidebook"
      edit={Boolean(book)}
      berubah={berubah}
      status={status}
      onSubmit={handleSubmit}
      judulPratinjau="Pratinjau sampul"
      pratinjau={
        <>
          <div className="grid place-items-center rounded-lg bg-[#eaf0f7] py-7">
            <BookCover judul={judul.trim() || "Judul Guidebook"} />
          </div>
          <Rincian
            data={[
              ["Tanggal", formatTanggal(book?.tanggal ?? hariIni())],
              ["Halaman", file ? pdf.halaman : book?.jumlah_halaman],
              ["Ukuran", file ? formatUkuran(file.size) : book?.ukuran_bytes && formatUkuran(book.ukuran_bytes)],
            ]}
          />
          {book && HALAMAN_PUBLIK_TAYANG && <LihatDiWebsite href={`/guidebook/${book.slug}`} />}
        </>
      }
    >
      <Isian label="Judul Guidebook" htmlFor="judul">
        <input id="judul" type="text" placeholder="Judul" value={judul} onChange={(e) => setJudul(e.target.value)} className={field} required />
      </Isian>
      <Isian label="Deskripsi" htmlFor="deskripsi">
        <textarea id="deskripsi" value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} placeholder="Deskripsi guidebook" className={`${field} block resize-y`} rows={6} required />
      </Isian>
      <PilihPdf pdf={pdf} sekarang={book && { url: book.pdf_url, info: infoPdf(book) }} disabled={status.saving} />
    </FormAdmin>
  );
}
