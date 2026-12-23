import s from "./home.module.css";

// Gambar garis hiasan di belakang Profil Singkat: roda berjari-jari dan
// segi delapan dari bentuk logo Demustar. Digambar sendiri, tanpa berkas gambar.
const CX = 190;
const CY = 470;

const point = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
};

const octagon = (cx: number, cy: number, r: number, turn = 22.5) =>
  `M${Array.from({ length: 8 }, (_, i) => point(cx, cy, r, turn + i * 45)).join("L")}Z`;

const spokes = Array.from({ length: 48 }, (_, i) =>
  `M${point(CX, CY, i % 4 ? 130 : 60, i * 7.5)}L${point(CX, CY, 300, i * 7.5)}`
).join("");

const ticks = Array.from({ length: 120 }, (_, i) =>
  `M${point(CX, CY, 312, i * 3)}L${point(CX, CY, i % 5 ? 319 : 328, i * 3)}`
).join("");

const smallShapes = [[470, 150, 20], [640, 330, 14], [560, 520, 24], [800, 455, 16], [740, 140, 12]]
  .map(([x, y, r]) => octagon(x, y, r) + octagon(x, y, r * 0.5))
  .join("");

export default function BlueprintArt() {
  return (
    <div className={s.blueprint} aria-hidden="true">
      <svg viewBox="0 0 975 625" fill="none" stroke="#fff">
        <g className={s.wheel} style={{ transformOrigin: `${CX}px ${CY}px` }}>
          {[60, 95, 130, 170, 210, 255, 300].map((r) => <circle key={r} cx={CX} cy={CY} r={r} />)}
          <path d={spokes} />
          <path d={ticks} />
          <path d={octagon(CX, CY, 300) + octagon(CX, CY, 60)} />
        </g>
        <path d="M120 -20L780 640M250 -20L910 640M-40 330L420 -130M300 640L975 -35M480 640L975 145" />
        <path strokeDasharray="4 9" d="M330 60H900M400 420H940M700 0V625" />
        <path d={smallShapes} />
      </svg>
    </div>
  );
}
