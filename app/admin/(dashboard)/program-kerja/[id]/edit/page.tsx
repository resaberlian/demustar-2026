"use client";

import MuatData from "@/components/admin/MuatData";
import ProgramKerjaForm, { type ProgramKerja } from "@/components/program-kerja/ProgramKerjaForm";

export default function EditProgramKerjaPage() {
  return (
    <MuatData<ProgramKerja> nama="Program Kerja" basis="/admin/program-kerja" tabel="program_kerja">
      {(data) => <ProgramKerjaForm program={data} />}
    </MuatData>
  );
}
