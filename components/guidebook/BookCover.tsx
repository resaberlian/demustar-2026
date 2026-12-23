import Image from "next/image";
import { headingFont } from "@/components/home/fonts";
import s from "./cover.module.css";

// Sampul dibuat dari judul, jadi admin nanti cukup mengunggah PDF tanpa gambar sampul.
export default function BookCover({ judul }: { judul: string }) {
  return (
    <div className={`${s.book} ${headingFont.variable}`} aria-hidden="true">
      <Image src="/logo.PNG" alt="" width={96} height={96} />
      <span className={s.bookTitle}>{judul}</span>
      <span className={s.bookFoot}>Demustar Poltekimipas</span>
    </div>
  );
}
