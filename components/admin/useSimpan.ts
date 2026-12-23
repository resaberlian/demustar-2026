"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/src/lib/supabase";

type Unggah = (bucket: string, path: string, file: File) => Promise<string>;
type Hasil = { bersihkan?: () => Promise<unknown>; catatan?: string };

const pesanGagal = (err: unknown) => {
  const pesan = (err as Error)?.message ?? "";
  if (/row-level security|jwt/i.test(pesan)) return "Gagal menyimpan. Sesi habis atau akun ini tidak punya izin. Coba login ulang.";
  if (/failed to fetch|load failed|network/i.test(pesan)) return "Gagal menyimpan. Periksa koneksi internet, lalu coba lagi.";
  return `Gagal menyimpan. ${pesan}`;
};

/** Tanpa izin, database tidak memberi error, hanya tidak mengubah apa pun. */
export function pastikanBerubah({ data, error }: { data: unknown[] | null; error: Error | null }) {
  if (error) throw error;
  if (!data?.length) throw new Error("Akun ini tidak punya izin, atau datanya sudah dihapus.");
}

/** Urutan aman: unggah berkas baru, simpan data, baru hapus berkas lama. Kalau gagal, berkas baru dibersihkan. */
export function useSimpan(basis: string) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  const simpan = async (jumlahBerkas: number, kerja: (unggah: Unggah) => Promise<Hasil | void>) => {
    setSaving(true);
    setError("");
    const baru: [string, string][] = [];
    let hasil: Hasil | void;
    try {
      if (jumlahBerkas) setProgress(5);
      hasil = await kerja(async (bucket, path, file) => {
        const storage = supabase.storage.from(bucket);
        const { error } = await storage.upload(path, file, { contentType: file.type });
        if (error) throw error;
        baru.push([bucket, path]);
        setProgress(Math.round((baru.length / jumlahBerkas) * 100));
        return storage.getPublicUrl(path).data.publicUrl;
      });
    } catch (err) {
      await Promise.allSettled(baru.map(([bucket, path]) => supabase.storage.from(bucket).remove([path])));
      setError(pesanGagal(err));
      setSaving(false);
      setProgress(0);
      return;
    }
    await hasil?.bersihkan?.();
    setDone(hasil?.catatan ?? "Berhasil disimpan!");
    setTimeout(() => router.push(basis), hasil?.catatan ? 6000 : 1200);
  };

  return { saving, progress, done, error, setError, simpan, keDaftar: () => router.push(basis) };
}
