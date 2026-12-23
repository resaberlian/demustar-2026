"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Anak-anaknya muncul berurutan sekali saat digulir. Isi baru disembunyikan setelah
// JavaScript berjalan, jadi tetap terlihat kalau skripnya gagal dimuat.
export default function Reveal({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = ([...root.children] as HTMLElement[]).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight
    );
    items.forEach((el) => { el.style.opacity = "0"; });

    const show = (el: HTMLElement) => { el.style.opacity = ""; };
    const view = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((entry, order) => {
        const el = entry.target as HTMLElement;
        view.unobserve(el);
        show(el);
        el.animate(
          [{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }],
          { duration: 700, delay: order * 120, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
        );
      });
    }, { threshold: 0.08 });
    items.forEach((el) => view.observe(el));

    return () => {
      view.disconnect();
      items.forEach(show);
    };
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
