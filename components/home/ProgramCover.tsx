"use client";

import Image from "next/image";
import { useState } from "react";
import s from "./home.module.css";

// Sampul yang sebagian besar putih (laporan, surat) dianggap dokumen.
// Rasio gambar tidak bisa dipakai karena ada foto yang juga hampir seukuran A4.
function isDocument(img: HTMLImageElement) {
  try {
    const size = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    let white = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 225 && data[i + 1] > 225 && data[i + 2] > 225) white++;
    }
    return white / (size * size) > 0.6;
  } catch {
    return false;
  }
}

export default function ProgramCover({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  const [paper, setPaper] = useState(false);

  return (
    <div className={paper ? `${s.cardPhoto} ${s.cardPaper}` : s.cardPhoto}>
      {src ? (
        <div className={s.cover}>
          <Image src={src} alt={alt} fill sizes={sizes} onLoad={(e) => setPaper(isDocument(e.currentTarget))} />
        </div>
      ) : (
        <div className={s.coverEmpty} />
      )}
    </div>
  );
}
