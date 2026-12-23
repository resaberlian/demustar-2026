"use client";

import { hapusBerkasProgram } from "@/components/admin/berkas";
import DaftarAdmin from "@/components/admin/DaftarAdmin";
import { formatTanggal } from "@/components/admin/format";
import type { Laporan } from "@/components/laporan/LaporanForm";

export default function AdminLaporanPage() {
  return (
    <DaftarAdmin<Laporan>
      nama="Laporan"
      basis="/admin/laporan"
      tabel="laporan"
      urut={["created_at"]}
      hapusBerkas={(l) => hapusBerkasProgram([l.pdf_url])}
      kartu={(l) => ({ judul: l.judul, info: `${formatTanggal(l.created_at)} • PDF`, isi: l.deskripsi, lihat: l.pdf_url })}
    />
  );
}
