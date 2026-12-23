"use client";

import { hapusBerkasProgram } from "@/components/admin/berkas";
import DaftarAdmin from "@/components/admin/DaftarAdmin";
import { formatWaktuWib, labelStatus } from "@/components/program-kerja/format";
import type { ProgramKerja } from "@/components/program-kerja/ProgramKerjaForm";

export default function ProgramKerjaAdminPage() {
  return (
    <DaftarAdmin<ProgramKerja>
      nama="Program Kerja"
      basis="/admin/program-kerja"
      tabel="program_kerja"
      urut={["created_at"]}
      hapusBerkas={(p) => hapusBerkasProgram([p.image_url, ...(p.dokumentasi ?? [])])}
      kartu={(p) => ({
        judul: p.nama_program,
        info: `${formatWaktuWib(p.waktu_pelaksanaan)} • ${labelStatus(p.status)}`,
        isi: `PJ: ${p.penanggung_jawab ?? "-"}`,
        foto: p.image_url,
        lihat: `/program-kerja/${p.slug}`,
      })}
    />
  );
}
