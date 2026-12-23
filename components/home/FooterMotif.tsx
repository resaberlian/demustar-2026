"use client";

import { useEffect, useRef } from "react";
import s from "./home.module.css";

// Lingkaran melati, padi, dan kapas (padi dan kapas diambil dari lambang).
// Gambarnya dibuat oleh scripts/buat-motif-footer.mjs. Putarannya hanya berjalan saat footer terlihat.
export default function FooterMotif() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      el.classList.toggle(s.motifMoving, entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={s.motif} aria-hidden="true">
      <span className={s.motifLeft} />
      <span className={s.motifRight} />
    </div>
  );
}
