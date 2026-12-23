"use client";

import { useState, type DragEvent } from "react";
import { Upload } from "lucide-react";

export default function AreaUnggah({
  id,
  teks,
  bantuan,
  accept,
  multiple,
  disabled,
  onPilih,
}: {
  id: string;
  teks: string;
  bantuan: string;
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  onPilih: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const saatTarik = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    setDragging(e.type === "dragover");
    if (e.type === "drop" && !disabled) onPilih([...e.dataTransfer.files].slice(0, multiple ? undefined : 1));
  };

  return (
    <>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = ""; // supaya file yang sama bisa dipilih lagi
          if (files.length) onPilih(files);
        }}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        onDragOver={saatTarik}
        onDragLeave={saatTarik}
        onDrop={saatTarik}
        className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center transition hover:border-yellow-500 peer-focus-visible:border-yellow-500 peer-focus-visible:ring-2 peer-focus-visible:ring-yellow-500/50 ${dragging ? "border-yellow-500 bg-yellow-500/10" : "border-zinc-700 bg-zinc-950"}`}
      >
        <Upload size={24} className="mb-1 text-yellow-500" aria-hidden="true" />
        <span className="font-medium">{teks}</span>
        <span className="text-sm text-gray-400">{bantuan}</span>
      </label>
    </>
  );
}
