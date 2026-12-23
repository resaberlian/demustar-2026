import { Barlow_Semi_Condensed } from "next/font/google";

// Font judul khusus Beranda. preload dimatikan agar halaman lain tidak ikut memuatnya.
export const headingFont = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--home-heading",
  preload: false,
});
