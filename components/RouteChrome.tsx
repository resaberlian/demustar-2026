"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Beranda memakai header/footer desain baru; halaman lain tetap memakai yang lama.
export default function RouteChrome({ home, other }: { home: ReactNode; other: ReactNode }) {
  return usePathname() === "/" ? home : other;
}
