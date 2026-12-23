"use client";

import MuatData from "@/components/admin/MuatData";
import GuidebookForm, { type SavedGuidebook } from "@/components/guidebook/GuidebookForm";

export default function EditGuidebookPage() {
  return (
    <MuatData<SavedGuidebook> nama="Guidebook" basis="/admin/guidebook" tabel="guidebook">
      {(data) => <GuidebookForm book={data} />}
    </MuatData>
  );
}
