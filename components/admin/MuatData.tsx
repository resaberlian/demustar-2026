"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/src/lib/supabase";

/** Mengambil satu data untuk halaman edit. */
export default function MuatData<T>({ nama, basis, tabel, children }: { nama: string; basis: string; tabel: string; children: (data: T) => ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const [hasil, setHasil] = useState<{ data: T | null; gagal: boolean }>();

  useEffect(() => {
    supabase
      .from(tabel)
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error }) => setHasil({ data: data as T | null, gagal: Boolean(error) }));
  }, [tabel, id]);

  if (!hasil) return <p className="text-gray-400">Memuat...</p>;
  if (hasil.data) return children(hasil.data);

  return (
    <>
      <p>{hasil.gagal ? "Data gagal dimuat. Muat ulang halaman ini." : `${nama} tidak ditemukan.`}</p>
      <Link href={basis} className="inline-flex min-h-11 items-center text-yellow-500 hover:underline">Kembali ke daftar</Link>
    </>
  );
}
