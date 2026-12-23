"use client";

// Komponen klien supaya data gambarnya ikut kode halaman. Sebagai komponen server,
// SVG sebesar ini kadang memicu error hydration.

// Pola titik hiasan: baris melengkung, titik membesar di tengah lalu mengecil ke tepi.
// Digabung jadi satu path supaya ringan dan tidak menambah ratusan elemen ke halaman.
const dotsPath = Array.from({ length: 26 * 13 }, (_, n) => {
  const i = n % 26;
  const j = Math.floor(n / 26);
  const size = Math.sin((Math.PI * (i + 1)) / 27) * Math.sin((Math.PI * (j + 1)) / 14);
  const rx = Number((size * 7).toFixed(1));
  if (rx <= 0.6) return "";
  const ry = Number((rx * 0.75).toFixed(1));
  const y = Math.round(250 - i * 3 - i * i * 0.36 + j * 19);
  return `M${(i * 23 + j * 7 - rx).toFixed(1)} ${y}a${rx} ${ry} 0 1 0 ${(rx * 2).toFixed(1)} 0a${rx} ${ry} 0 1 0 ${(-rx * 2).toFixed(1)} 0`;
}).join("");

export default function DotPattern({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 680 500" aria-hidden="true">
      <path d={dotsPath} />
    </svg>
  );
}
