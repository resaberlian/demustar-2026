"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ImageIcon } from "lucide-react";
import { supabase } from "@/src/lib/supabase";

type Kartu = { judul: string; info: ReactNode; isi?: string | null; foto?: string | null; lihat: string; labelLihat?: string };

const aksi =
  "flex min-h-11 items-center justify-center rounded-lg border border-zinc-700 text-sm font-medium transition hover:bg-zinc-800 disabled:opacity-50 sm:border-0 sm:px-3 sm:text-base";

/** Daftar dengan tombol Lihat, Edit, dan Hapus. Dipakai semua menu admin. */
export default function DaftarAdmin<T extends { id: number }>({
  nama,
  basis,
  tabel,
  urut,
  keterangan,
  kartu,
  hapusBerkas,
}: {
  nama: string;
  basis: string;
  tabel: string;
  urut: string[];
  keterangan?: string;
  kartu: (item: T) => Kartu;
  /** Dipanggil setelah datanya terhapus. Mengembalikan pesan kalau berkasnya gagal dihapus. */
  hapusBerkas: (item: T) => Promise<string>;
}) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const kolomUrut = urut.join();

  useEffect(() => {
    let query = supabase.from(tabel).select("*");
    for (const kolom of kolomUrut.split(",")) query = query.order(kolom, { ascending: false });
    query.then(({ data, error }) => {
      if (error) setError(`Gagal memuat data: ${error.message}`);
      setItems((data as T[] | null) ?? []);
    });
  }, [tabel, kolomUrut]);

  const handleDelete = async (item: T, judul: string) => {
    if (!confirm(`Hapus "${judul}" beserta berkasnya? Tindakan ini tidak bisa dibatalkan.`)) return;
    setDeleting(item.id);
    setError("");

    // Tanpa izin, database tidak memberi error, hanya tidak menghapus apa pun
    const { data, error } = await supabase.from(tabel).delete().eq("id", item.id).select("id");
    if (error || !data.length) {
      setError(`"${judul}" gagal dihapus. ${error?.message ?? "Akun ini tidak punya izin."}`);
    } else {
      setItems((prev) => prev && prev.filter((i) => i.id !== item.id));
      const pesan = await hapusBerkas(item);
      if (pesan) setError(`Data terhapus, tapi ${pesan}`);
    }
    setDeleting(null);
  };

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">{nama}</h1>
        <Link href={`${basis}/create`} className="flex min-h-11 items-center justify-center rounded-lg bg-yellow-500 px-4 font-semibold text-black transition hover:bg-yellow-600">
          + Tambah {nama}
        </Link>
      </div>

      {keterangan && <p className="mb-6 text-sm text-gray-400">{keterangan}</p>}
      {error && <p role="alert" className="mb-4 break-words rounded-lg bg-red-600/20 p-3 text-red-400">{error}</p>}
      {items === null && <p className="text-gray-400">Memuat...</p>}
      {items?.length === 0 && !error && (
        <p className="rounded-lg border border-zinc-800 bg-zinc-900 p-8 text-center text-gray-400">
          Belum ada {nama.toLowerCase()}. Klik &quot;+ Tambah {nama}&quot; untuk menambah yang pertama.
        </p>
      )}

      <ul className="space-y-4">
        {items?.map((item) => {
          const k = kartu(item);
          return (
            <li key={item.id} className="flex flex-col gap-4 rounded-lg border border-zinc-800 bg-zinc-900 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
              <div className="flex min-w-0 gap-4">
                {k.foto !== undefined && (
                  <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-zinc-800 text-zinc-600">
                    {k.foto ? <Image src={k.foto} alt="" fill sizes="80px" className="object-cover" /> : <ImageIcon size={24} aria-hidden="true" />}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="line-clamp-3 break-words font-semibold">{k.judul}</h2>
                  <p className="mt-1 text-sm text-gray-400">{k.info}</p>
                  {k.isi && <p className="mt-2 line-clamp-2 text-sm text-gray-400">{k.isi}</p>}
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-3 gap-2 sm:flex sm:gap-0">
                <Link href={k.lihat} target="_blank" aria-label={`${k.labelLihat ?? "Lihat"} ${k.judul}`} className={`${aksi} text-gray-300`}>{k.labelLihat ?? "Lihat"}</Link>
                <Link href={`${basis}/${item.id}/edit`} aria-label={`Edit ${k.judul}`} className={`${aksi} text-yellow-500`}>Edit</Link>
                <button type="button" aria-label={`Hapus ${k.judul}`} onClick={() => handleDelete(item, k.judul)} disabled={deleting !== null} className={`${aksi} text-red-400`}>
                  {deleting === item.id ? "Menghapus..." : "Hapus"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
