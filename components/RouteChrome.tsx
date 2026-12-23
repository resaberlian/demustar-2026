"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Footer website tidak ditampilkan di halaman admin. */
export default function RouteChrome({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
