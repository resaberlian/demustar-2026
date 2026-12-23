"use client";

import { useRef, useState } from "react";
import { FileText, X } from "lucide-react";
import { formatUkuran } from "./format";
import AreaUnggah from "./AreaUnggah";
import { MB } from "./berkas";
import { Isian } from "./FormAdmin";

const MAX_BYTES = 50 * MB;

async function isPdf(file: File) {
  return file.size > 0 && (await file.slice(0, 1024).text()).includes("%PDF-");
}

// Kalau PDF tidak bisa dibaca, jumlah halaman dikosongkan dan tidak ditampilkan
async function hitungHalaman(file: File) {
  try {
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false });
    return pdf.getPageCount() || null;
  } catch {
    return null;
  }
}

export function usePdf(setError: (pesan: string) => void, edit: boolean) {
  const [file, setFile] = useState<File | null>(null);
  const [halaman, setHalaman] = useState<number | null>(null);
  const terakhir = useRef<File | null>(null);

  const batal = () => {
    terakhir.current = null;
    setFile(null);
    setHalaman(null);
  };

  const pilih = async (baru: File) => {
    setError("");
    batal();
    terakhir.current = baru;
    const salah =
      baru.size > MAX_BYTES ? `Ukuran PDF maksimal ${formatUkuran(MAX_BYTES)}.` : (await isPdf(baru)) ? "" : "File harus berupa PDF.";
    if (terakhir.current !== baru) return; // sudah diganti pilihan lain
    if (salah) {
      batal();
      return setError(edit ? `${salah} PDF yang sekarang tetap dipakai.` : salah);
    }
    // Jenis file dari ponsel kadang kosong, padahal bucket hanya menerima application/pdf
    setFile(baru.type === "application/pdf" ? baru : new File([baru], baru.name, { type: "application/pdf" }));
    const jumlah = await hitungHalaman(baru);
    if (terakhir.current === baru) setHalaman(jumlah);
  };

  return { file, halaman, pilih, batal, hitung: () => (file ? hitungHalaman(file) : null), memeriksa: () => !file && terakhir.current !== null };
}

export default function PilihPdf({
  pdf: { file, pilih, batal },
  sekarang,
  disabled,
}: {
  pdf: ReturnType<typeof usePdf>;
  sekarang?: { url: string; info: string };
  disabled: boolean;
}) {
  return (
    <>
      {sekarang && (
        <Isian label="File PDF sekarang">
          <div className="flex flex-wrap items-center gap-x-3 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2">
            <FileText size={24} className="shrink-0 text-yellow-500" aria-hidden="true" />
            <span className="min-w-0 flex-1 break-words text-gray-300">{sekarang.info}</span>
            <a href={sekarang.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center text-sm font-semibold text-yellow-500 hover:underline">
              Buka PDF
            </a>
          </div>
        </Isian>
      )}
      <Isian label={sekarang ? "Ganti PDF (opsional)" : "File PDF"}>
        <AreaUnggah
          id="pdf"
          teks={file ? "Pilih PDF lain atau tarik ke sini" : "Pilih PDF atau tarik ke sini"}
          bantuan="Maksimal 50 MB"
          accept="application/pdf,.pdf"
          disabled={disabled}
          onPilih={([f]) => f && pilih(f)}
        />
        {file && (
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-yellow-500/50 bg-yellow-500/5 p-3">
            <FileText size={24} className="shrink-0 text-yellow-500" aria-hidden="true" />
            <div className="min-w-0 flex-1" role="status">
              <p className="truncate font-medium" title={file.name}>{file.name}</p>
              <p className="text-sm text-gray-400">{formatUkuran(file.size)}</p>
            </div>
            {!disabled && (
              <button
                type="button"
                aria-label="Batalkan file yang dipilih"
                onClick={batal}
                className="grid size-11 shrink-0 place-items-center rounded-lg text-gray-400 hover:bg-zinc-800 hover:text-white"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </Isian>
    </>
  );
}
