"use client";

// Komponen klien supaya data gambarnya ikut kode halaman. Sebagai komponen server,
// SVG sebesar ini kadang memicu error hydration.
import s from "./home.module.css";

// Ilustrasi hiasan di belakang Profil Singkat: denah kursi sidang setengah lingkaran.
// Tiap baris menyala bergantian dari depan ke belakang, seperti aspirasi yang disuarakan.
const rows = Array.from({ length: 9 }, (_, row) => {
  const r = 128 + row * 46;
  const size = 9 + row * 1.1;
  const seats = Math.round((Math.PI * r) / (size * 2.5));
  const d = Array.from({ length: seats + 1 }, (_, i) => {
    const a = Math.PI * (i / seats);
    return `M${(520 - r * Math.cos(a)).toFixed(1)} ${(510 - r * Math.sin(a)).toFixed(1)}h.01`;
  }).join("");
  return { d, size: size.toFixed(1), delay: `${(row * 0.3).toFixed(1)}s` };
});

export default function ParliamentArt() {
  return (
    <svg className={s.parliament} viewBox="0 0 1040 530" fill="none" aria-hidden="true">
      {rows.map(({ d, size, delay }) => (
        <path key={size} d={d} strokeWidth={size} style={{ animationDelay: delay }} />
      ))}
    </svg>
  );
}
