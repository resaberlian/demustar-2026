"use client";

import { useEffect, useRef } from "react";
import s from "./home.module.css";

// Detik awal animasi, dipilih karena bentuk pitanya sudah bagus sejak pertama terlihat
const START = 3;
const FRAME_MS = 1000 / 30;

const smooth = (a: number, b: number, v: number) => {
  const n = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return n * n * (3 - 2 * n);
};

// Dua pita garis halus di belakang Profil Singkat, terinspirasi pola pengaman (guilloche)
// pada paspor dan dokumen resmi. Garisnya terpilin pelan dan memudar di belakang teks.
// h adalah tinggi section, spill adalah bagian kanvas yang meluber ke section berikutnya.
function draw(ctx: CanvasRenderingContext2D, w: number, h: number, spill: number, time: number, stacked: boolean) {
  ctx.clearRect(0, 0, w, h + spill);

  const glow = ctx.createRadialGradient(w * 0.8, h * 0.45, 0, w * 0.8, h * 0.45, w * 0.42);
  glow.addColorStop(0, "rgba(120,170,225,.20)");
  glow.addColorStop(1, "rgba(120,170,225,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h + spill);

  const band = (lines: number, phase: number, rgb: string, offset: number, spread: number, alpha: number) => {
    const color = ctx.createLinearGradient(0, 0, w, 0);
    color.addColorStop(0, `rgba(${rgb},.10)`);
    color.addColorStop(0.3, `rgba(${rgb},.35)`);
    color.addColorStop(0.55, `rgba(${rgb},.9)`);
    color.addColorStop(1, `rgba(${rgb},.75)`);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;

    for (let i = 0; i < lines; i++) {
      const t = i / (lines - 1);
      ctx.globalAlpha = alpha * (0.2 + 0.8 * Math.sin(Math.PI * t));
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 12) {
        const u = x / w;
        const mid = h * (0.955 + offset - 0.66 * smooth(0.36, 1.02, u));
        const twist = Math.sin(u * 5.4 + phase + time * 0.35);
        const y =
          mid +
          Math.sin(u * 4.6 + time * 0.28 + phase + t * 1.3) * h * 0.045 * (0.4 + u) +
          (t - 0.5) * spread * (0.22 + 0.5 * u) * twist * 2;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  const density = stacked ? 0.5 : 1;
  const strength = stacked ? 0.6 : 1;
  band(26 * density, 0, "67,132,201", 0, 150, 0.55 * strength);
  band(20 * density, 2.2, "4,54,102", 0.02, 120, 0.38 * strength);

  // Memudar di tepi atas, di belakang teks, dan setelah melewati batas bawah section
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const top = h * (stacked ? 0.72 : 0.34);
  let fade = ctx.createLinearGradient(0, 0, 0, top);
  fade.addColorStop(stacked ? 0.72 : 0, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, top);
  fade = ctx.createLinearGradient(0, h + spill * 0.12, 0, h + spill * 0.75);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, h, w, spill);
  if (!stacked) {
    ctx.translate(w * 0.21, h * 0.42);
    ctx.scale(w * 0.35, h * 0.45);
    fade = ctx.createRadialGradient(0, 0, 0.64, 0, 0, 1);
    fade.addColorStop(0, "rgba(0,0,0,.9)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(-1, -1, 2, 2);
  }
  ctx.restore();
}

export default function SilkLines() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stackedLayout = window.matchMedia("(max-width: 1023px)");
    let frame = 0;
    let visible = false;
    let time = START;
    let last = 0;
    let spill = 0;

    const paint = () => draw(ctx, canvas.clientWidth, canvas.clientHeight - spill, spill, time, stackedLayout.matches);
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const elapsed = now - last;
      if (elapsed < FRAME_MS - 2) return;
      // Jeda panjang (tab disembunyikan) tidak membuat gerakannya melompat
      time += Math.min(elapsed, 100) / 1000;
      last = now;
      paint();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !still.matches) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      // Luberan diatur di CSS lewat bottom yang bernilai negatif
      spill = Math.max(0, -parseFloat(getComputedStyle(canvas).bottom) || 0);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint();
    });
    // Hanya bergerak selama bagian ini terlihat di layar
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });

    resize.observe(canvas);
    view.observe(canvas);
    still.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      still.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={ref} className={s.silk} aria-hidden="true" />;
}
