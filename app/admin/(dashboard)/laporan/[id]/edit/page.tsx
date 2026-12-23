"use client";

import MuatData from "@/components/admin/MuatData";
import LaporanForm, { type Laporan } from "@/components/laporan/LaporanForm";

export default function EditLaporanPage() {
  return (
    <MuatData<Laporan> nama="Laporan" basis="/admin/laporan" tabel="laporan">
      {(data) => <LaporanForm laporan={data} />}
    </MuatData>
  );
}
