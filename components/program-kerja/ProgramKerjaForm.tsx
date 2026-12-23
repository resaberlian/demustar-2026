"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon, X } from "lucide-react";
import AreaUnggah from "@/components/admin/AreaUnggah";
import { BUCKET_PROGRAM, hapusBerkasProgram, MB } from "@/components/admin/berkas";
import FormAdmin, { field, Isian, LihatDiWebsite, Rincian } from "@/components/admin/FormAdmin";
import { pastikanBerubah, useSimpan } from "@/components/admin/useSimpan";
import RichTextEditor from "@/components/RichTextEditor";
import { supabase } from "@/src/lib/supabase";
import { dariIsianWib, formatWaktuWib, keIsianWib, labelStatus, STATUS } from "./format";

export type ProgramKerja = {
  id: number;
  nama_program: string;
  slug: string;
  deskripsi_program: string;
  tujuan_program: string;
  penanggung_jawab: string | null;
  status: string | null;
  waktu_pelaksanaan: string;
  image_url: string | null;
  dokumentasi: string[] | null;
};

/** Foto yang sudah tersimpan hanya punya url; foto yang baru dipilih punya file. */
type Foto = { url: string; file?: File };

const JENIS_FOTO: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_FOTO = 20 * MB;
const kosong = (html: string) => !html.replace(/<[^>]*>|&nbsp;/g, "").trim();

async function periksaFoto(file: File) {
  if (!JENIS_FOTO[file.type]) return `"${file.name}" bukan foto JPG, PNG, atau WebP.`;
  if (file.size > MAX_FOTO) return `"${file.name}" lebih dari 20 MB.`;
  try {
    (await createImageBitmap(file)).close();
    return "";
  } catch {
    return `"${file.name}" rusak atau tidak bisa dibaca.`;
  }
}

function TombolHapus({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="absolute right-0 top-0 grid size-11 place-items-center">
      <span className="grid size-7 place-items-center rounded-full bg-black/75 text-white"><X size={16} aria-hidden="true" /></span>
    </button>
  );
}

export default function ProgramKerjaForm({ program }: { program?: ProgramKerja }) {
  const status = useSimpan("/admin/program-kerja");
  const awal = {
    nama_program: program?.nama_program ?? "",
    deskripsi_program: program?.deskripsi_program ?? "",
    tujuan_program: program?.tujuan_program ?? "",
    penanggung_jawab: program?.penanggung_jawab ?? "",
    status: program?.status ?? "draft",
    waktu: program ? keIsianWib(program.waktu_pelaksanaan) : "",
  };
  const [form, setForm] = useState(awal);
  const isi = (baru: Partial<typeof awal>) => setForm((f) => ({ ...f, ...baru }));
  const [sampul, setSampul] = useState<Foto | null>(program?.image_url ? { url: program.image_url } : null);
  const [fotoAwal] = useState(() => (program?.dokumentasi ?? []).map((url): Foto => ({ url })));
  const [foto, setFoto] = useState<Foto[]>(fotoAwal);

  const sampulBerubah = Boolean(sampul?.file) || (sampul?.url ?? null) !== (program?.image_url ?? null);
  const fotoBerubah = foto.length !== fotoAwal.length || foto.some((f, i) => f !== fotoAwal[i]);
  const berubah = sampulBerubah || fotoBerubah || (Object.keys(awal) as (keyof typeof awal)[]).some((k) => form[k] !== awal[k]);

  const pilihFoto = async (files: File[], terima: (foto: Foto[]) => void) => {
    status.setError("");
    const pesan = await Promise.all(files.map(periksaFoto));
    terima(files.filter((_, i) => !pesan[i]).map((file) => ({ file, url: URL.createObjectURL(file) })));
    const salah = pesan.filter(Boolean);
    if (salah.length) status.setError(salah.join(" "));
  };

  const handleSubmit = () => {
    if (!form.nama_program.trim() || !form.penanggung_jawab.trim()) return status.setError("Nama program dan penanggung jawab harus diisi.");
    if (kosong(form.deskripsi_program) || kosong(form.tujuan_program)) return status.setError("Deskripsi dan tujuan program harus diisi.");
    if (!form.waktu) return status.setError("Waktu pelaksanaan harus diisi.");
    if (!berubah) return status.keDaftar();

    const jumlah = (sampul?.file ? 1 : 0) + foto.filter((f) => f.file).length;
    return status.simpan(jumlah, async (unggah) => {
      // Hanya kolom yang benar-benar berubah yang dikirim, supaya isi lain tidak ikut tertulis ulang
      const data: Record<string, unknown> = {};
      for (const k of ["nama_program", "penanggung_jawab", "deskripsi_program", "tujuan_program", "status"] as const) {
        if (!program || form[k] !== awal[k]) data[k] = form[k].trim();
      }
      if (form.waktu !== awal.waktu) data.waktu_pelaksanaan = dariIsianWib(form.waktu);

      const simpanFoto = (f: Foto, folder: string, i: number) =>
        f.file ? unggah(BUCKET_PROGRAM, `${folder}/${folder}-${Date.now()}-${i}.${JENIS_FOTO[f.file.type]}`, f.file) : f.url;
      if (sampulBerubah) data.image_url = sampul && (await simpanFoto(sampul, "cover", 0));
      if (fotoBerubah || !program) {
        const urls: string[] = [];
        for (const [i, f] of foto.entries()) urls.push(await simpanFoto(f, "dokumentasi", i));
        data.dokumentasi = urls;
      }

      if (!program) {
        const { error } = await supabase.from("program_kerja").insert(data);
        if (error) throw error;
        return;
      }

      pastikanBerubah(await supabase.from("program_kerja").update(data).eq("id", program.id).select("id"));

      // Database membuat alamat baru setiap nama berubah. Alamat lama dikembalikan supaya tautan yang sudah dibagikan tetap jalan.
      let catatan: string | undefined;
      if ("nama_program" in data) {
        const slug = await supabase.from("program_kerja").update({ slug: program.slug }).eq("id", program.id).select("id");
        if (slug.error || !slug.data.length) catatan = "Berhasil disimpan, tapi alamat halamannya ikut berubah. Tautan lama ke program ini tidak berlaku lagi.";
      }
      const lama = [sampulBerubah ? program.image_url : null, ...(program.dokumentasi ?? []).filter((url) => !foto.some((f) => f.url === url))];
      return { catatan, bersihkan: () => hapusBerkasProgram(lama) };
    });
  };

  return (
    <FormAdmin
      nama="Program Kerja"
      basis="/admin/program-kerja"
      edit={Boolean(program)}
      berubah={berubah}
      status={status}
      onSubmit={handleSubmit}
      judulPratinjau="Pratinjau kartu"
      pratinjau={
        <>
          <div className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950">
            <div className="relative grid aspect-[4/3] place-items-center bg-zinc-800 text-zinc-600">
              {sampul ? (
                <Image src={sampul.url} alt="" fill sizes="(min-width: 1024px) 280px, 100vw" unoptimized={Boolean(sampul.file)} className="object-cover" />
              ) : (
                <ImageIcon size={32} aria-hidden="true" />
              )}
            </div>
            <div className="p-4">
              <p className="line-clamp-4 break-words font-semibold">{form.nama_program.trim() || "Nama Program"}</p>
            </div>
          </div>
          <Rincian
            data={[
              ["Status", labelStatus(form.status)],
              ["Waktu", form.waktu && formatWaktuWib(dariIsianWib(form.waktu))],
              ["Dokumentasi", `${foto.length} foto`],
            ]}
          />
          {program && <LihatDiWebsite href={`/program-kerja/${program.slug}`} />}
        </>
      }
    >
      <Isian label="Nama Program" htmlFor="nama">
        <input id="nama" type="text" placeholder="Nama program" value={form.nama_program} onChange={(e) => isi({ nama_program: e.target.value })} className={field} required />
      </Isian>

      <Isian label="Foto Sampul">
        {sampul && (
          <div className="relative mb-3 aspect-video max-w-md overflow-hidden rounded-lg border border-zinc-700">
            <Image src={sampul.url} alt="Foto sampul" fill sizes="(min-width: 640px) 448px, 100vw" unoptimized={Boolean(sampul.file)} className="object-cover" />
            {!status.saving && <TombolHapus label="Hapus foto sampul" onClick={() => setSampul(null)} />}
          </div>
        )}
        <AreaUnggah
          id="sampul"
          teks={sampul ? "Ganti foto atau tarik ke sini" : "Pilih foto atau tarik ke sini"}
          bantuan="JPG, PNG, atau WebP, maksimal 20 MB"
          accept="image/jpeg,image/png,image/webp"
          disabled={status.saving}
          onPilih={(files) => pilihFoto(files, ([f]) => f && setSampul(f))}
        />
      </Isian>

      <Isian label="Deskripsi Program">
        <RichTextEditor label="Deskripsi Program" content={awal.deskripsi_program} onChange={(html) => isi({ deskripsi_program: html })} placeholder="Tulis deskripsi program..." />
      </Isian>
      <Isian label="Tujuan Program">
        <RichTextEditor label="Tujuan Program" content={awal.tujuan_program} onChange={(html) => isi({ tujuan_program: html })} placeholder="Tulis tujuan program..." />
      </Isian>

      <Isian label="Penanggung Jawab" htmlFor="pj">
        <input id="pj" type="text" placeholder="Penanggung jawab" value={form.penanggung_jawab} onChange={(e) => isi({ penanggung_jawab: e.target.value })} className={field} required />
      </Isian>

      <div className="grid gap-6 sm:grid-cols-2">
        <Isian label="Waktu Pelaksanaan (WIB)" htmlFor="waktu">
          <input id="waktu" type="datetime-local" value={form.waktu} onChange={(e) => isi({ waktu: e.target.value })} className={`${field} min-w-0 appearance-none [color-scheme:dark]`} required />
        </Isian>
        <Isian label="Status" htmlFor="status" bantuan="Catatan untuk admin. Apa pun statusnya, program tetap tampil di website.">
          <select id="status" value={form.status} onChange={(e) => isi({ status: e.target.value })} className={field}>
            {Object.entries(STATUS).map(([nilai, label]) => <option key={nilai} value={nilai}>{label}</option>)}
          </select>
        </Isian>
      </div>

      <Isian label={`Foto Dokumentasi (${foto.length})`}>
        {foto.length > 0 && (
          <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {foto.map((f, i) => (
              <li key={f.url} className={`relative aspect-square overflow-hidden rounded-lg border ${f.file ? "border-yellow-500" : "border-zinc-700"}`}>
                <Image src={f.url} alt={`Dokumentasi ${i + 1}`} fill sizes="(min-width: 640px) 200px, 45vw" unoptimized={Boolean(f.file)} className="object-cover" />
                {f.file && <span className="absolute bottom-0 left-0 rounded-tr-lg bg-yellow-500 px-2 text-sm font-semibold text-black">Baru</span>}
                {!status.saving && <TombolHapus label={`Hapus dokumentasi ${i + 1}`} onClick={() => setFoto((s) => s.filter((x) => x !== f))} />}
              </li>
            ))}
          </ul>
        )}
        <AreaUnggah
          id="dokumentasi"
          teks="Tambah foto atau tarik ke sini"
          bantuan="Bisa beberapa foto sekaligus, maksimal 20 MB per foto"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={status.saving}
          onPilih={(files) => pilihFoto(files, (baru) => setFoto((s) => [...s, ...baru]))}
        />
        {program && <p className="mt-2 text-sm text-gray-400">Foto baru terhapus atau tertambah setelah kamu menyimpan.</p>}
      </Isian>
    </FormAdmin>
  );
}
