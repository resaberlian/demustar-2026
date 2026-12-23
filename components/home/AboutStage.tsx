"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./home.module.css";

// Section Profil Singkat: cahaya lembut di belakang, lalu foto dan teks muncul sekali.
// Keadaan awal baru disembunyikan di sini, jadi tanpa JavaScript isinya tetap terlihat.
export default function AboutStage({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add(s.stageReady);
    const observer = new IntersectionObserver(([entry]) => {
      el.classList.toggle(s.stageMoving, entry.isIntersecting);
      if (entry.intersectionRatio >= 0.2) el.classList.add(s.stageOpen);
    }, { threshold: [0, 0.2] });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={className}>
      <div className={s.glow} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      {children}
    </section>
  );
}
