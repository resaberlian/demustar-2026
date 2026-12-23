"use client";

import Link from "next/link";
import type { DragEvent, FormEvent, MouseEvent, ReactNode } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { useSimpan } from "./useSimpan";

// text-base (16px) supaya iPhone tidak memperbesar halaman saat isian diketuk
export const field =
  "w-full min-h-12 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-base outline-none transition focus:border-yellow-500";

export function Isian({ label, htmlFor, bantuan, children }: { label: string; htmlFor?: string; bantuan?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      {htmlFor ? <label htmlFor={htmlFor} className="mb-2 block font-semibold">{label}</label> : <p className="mb-2 font-semibold">{label}</p>}
      {children}
      {bantuan && <p className="mt-2 text-sm text-gray-400">{bantuan}</p>}
    </div>
  );
}

/** Kerangka halaman tambah dan edit untuk semua menu admin. */
export default function FormAdmin({
  nama,
  basis,
  edit,
  berubah,
  status: { saving, progress, done, error },
  onSubmit,
  judulPratinjau,
  pratinjau,
  children,
}: {
  nama: string;
  basis: string;
  edit: boolean;
  berubah: boolean;
  status: ReturnType<typeof useSimpan>;
  onSubmit: () => void;
  judulPratinjau: string;
  pratinjau: ReactNode;
  children: ReactNode;
}) {
  const konfirmasiKeluar = (e: MouseEvent) => {
    if (berubah && !done && !window.confirm("Perubahan belum disimpan. Tetap keluar?")) e.preventDefault();
  };
  // Berkas yang meleset dari kotak unggah jangan sampai dibuka browser
  const tahanBerkas = (e: DragEvent) => {
    if (e.dataTransfer.types.includes("Files")) e.preventDefault();
  };

  return (
    <div onDragOver={tahanBerkas} onDrop={tahanBerkas}>
      <Link
        href={basis}
        onClick={konfirmasiKeluar}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-700 px-4 text-sm font-medium text-gray-300 transition hover:border-zinc-500 hover:text-white"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke {nama}
      </Link>

      <h1 className="mt-6 text-2xl font-bold">{edit ? "Edit" : "Tambah"} {nama}</h1>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            onSubmit();
          }}
          className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-900"
        >
          <div className="space-y-6 p-4 sm:p-6">{children}</div>

          {/* Di ponsel tombol simpan selalu terlihat di bawah layar */}
          <div className="sticky bottom-0 z-10 rounded-b-lg border-t border-zinc-800 bg-zinc-900 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 lg:static">
            {saving && progress > 0 && !done && (
              <div className="mb-4">
                <div className="h-2 w-full rounded-full bg-gray-700">
                  <div className="h-2 rounded-full bg-yellow-500 transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-2 text-center text-sm text-gray-400">{progress < 100 ? "Mengunggah berkas..." : "Menyimpan data..."}</p>
              </div>
            )}
            {done && <p role="status" className="mb-4 rounded-lg bg-green-600/20 p-3 text-green-400">{done}</p>}
            {error && <p role="alert" className="mb-4 break-words rounded-lg bg-red-600/20 p-3 text-red-400">{error}</p>}
            <div className="flex gap-3 sm:justify-between">
              <Link href={basis} onClick={konfirmasiKeluar} className="flex min-h-12 items-center rounded-lg border border-zinc-700 px-5 text-gray-300 transition hover:bg-zinc-800 hover:text-white">
                Batal
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="min-h-12 flex-1 rounded-lg bg-yellow-500 px-4 font-bold text-black transition hover:bg-yellow-600 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-8"
              >
                {saving ? "Menyimpan..." : edit ? "Simpan Perubahan" : "Simpan"}
              </button>
            </div>
          </div>
        </form>

        <aside className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-900 p-4 sm:p-6">
          <h2 className="mb-4 font-semibold">{judulPratinjau}</h2>
          {pratinjau}
        </aside>
      </div>
    </div>
  );
}

export function Rincian({ data }: { data: [string, ReactNode][] }) {
  return (
    <dl className="mt-5 space-y-2 text-sm">
      {data.map(([label, nilai]) => (
        <div key={label} className="flex justify-between gap-3">
          <dt className="shrink-0 text-gray-400">{label}</dt>
          <dd className="min-w-0 break-words text-right">{nilai || "-"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LihatDiWebsite({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-700 text-sm font-semibold transition hover:border-zinc-500"
    >
      Lihat di website <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
