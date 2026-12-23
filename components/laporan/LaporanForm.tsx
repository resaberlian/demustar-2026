"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { BUCKET_PROGRAM, hapusBerkasProgram, slugify } from "@/components/admin/berkas";
import FormAdmin, { field, Isian, LihatDiWebsite, Rincian } from "@/components/admin/FormAdmin";
import PilihPdf, { usePdf } from "@/components/admin/PilihPdf";
import { pastikanBerubah, useSimpan } from "@/components/admin/useSimpan";
import { formatTanggal, formatUkuran } from "@/components/admin/format";
import { supabase } from "@/src/lib/supabase";

export type Laporan = { id: number; judul: string; deskripsi: string | null; pdf_url: string; created_at: string };

export default function LaporanForm({ laporan }: { laporan?: Laporan }) {
  const status = useSimpan("/admin/laporan");
  const [judul, setJudul] = useState(laporan?.judul ?? "");
  const [deskripsi, setDeskripsi] = useState(laporan?.deskripsi ?? "");
  const [ukuran, setUkuran] = useState(0);
  const pdf = usePdf(status.setError, Boolean(laporan));
  const { file } = pdf;

  // Tabel laporan tidak menyimpan ukuran, jadi dibaca dari berkasnya. Kalau gagal, tidak ditampilkan.
  const url = laporan?.pdf_url;
  useEffect(() => {
    if (!url) return;
    fetch(url, { method: "HEAD" })
      .then((r) => r.ok && setUkuran(Number(r.headers.get("content-length")) || 0))
      .catch(() => {});
  }, [url]);

  const isi: Record<string, string> = {};
  if (judul !== (laporan?.judul ?? "")) isi.judul = judul.trim();
  if (deskripsi !== (laporan?.deskripsi ?? "")) isi.deskripsi = deskripsi.trim();
  const berubah = Object.keys(isi).length > 0 || file !== null;

  const handleSubmit = () => {
    if (!judul.trim() || !deskripsi.trim()) return status.setError("Judul dan deskripsi harus diisi.");
    if (pdf.memeriksa()) return status.setError("PDF masih diperiksa. Coba simpan lagi.");
    if (!file && !laporan) return status.setError("Pilih file PDF terlebih dahulu.");
    if (!berubah) return status.keDaftar();

    return status.simpan(file ? 1 : 0, async (unggah) => {
      const data = { ...isi };
      if (file) data.pdf_url = await unggah(BUCKET_PROGRAM, `laporan/laporan-${Date.now()}-${slugify(judul).slice(0, 80)}.pdf`, file);

      if (laporan) {
        pastikanBerubah(await supabase.from("laporan").update(data).eq("id", laporan.id).select("id"));
        return { bersihkan: async () => file && hapusBerkasProgram([laporan.pdf_url]) };
      }
      const { error } = await supabase.from("laporan").insert(data);
      if (error) throw error;
    });
  };

  const besar = file?.size ?? ukuran;
  return (
    <FormAdmin
      nama="Laporan"
      basis="/admin/laporan"
      edit={Boolean(laporan)}
      berubah={berubah}
      status={status}
      onSubmit={handleSubmit}
      judulPratinjau="Pratinjau"
      pratinjau={
        <>
          <div className="rounded-lg border border-zinc-700 bg-zinc-950 p-4">
            <FileText size={28} className="text-yellow-500" aria-hidden="true" />
            <p className="mt-3 line-clamp-4 break-words font-semibold">{judul.trim() || "Judul Laporan"}</p>
            <p className="mt-2 line-clamp-4 break-words text-sm text-gray-400">{deskripsi.trim() || "Deskripsi laporan"}</p>
          </div>
          <Rincian
            data={[
              ["Tanggal", formatTanggal(laporan?.created_at ?? new Date().toISOString())],
              ["Ukuran", besar > 0 && formatUkuran(besar)],
            ]}
          />
          {laporan && <LihatDiWebsite href="/laporan" />}
        </>
      }
    >
      <Isian label="Judul Laporan" htmlFor="judul">
        <input id="judul" type="text" placeholder="Judul" value={judul} onChange={(e) => setJudul(e.target.value)} className={field} required />
      </Isian>
      <Isian label="Deskripsi" htmlFor="deskripsi">
        <textarea id="deskripsi" value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} placeholder="Deskripsi laporan" className={`${field} block resize-y`} rows={6} required />
      </Isian>
      <PilihPdf
        pdf={pdf}
        sekarang={laporan && { url: laporan.pdf_url, info: ukuran ? `PDF, ${formatUkuran(ukuran)}` : "PDF" }}
        disabled={status.saving}
      />
    </FormAdmin>
  );
}
