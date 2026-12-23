"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { headingFont } from "./fonts";
import { navLinks } from "./links";
import s from "./home.module.css";

export default function HomeNavbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Kunci scroll halaman dan izinkan Escape menutup menu saat menu ponsel terbuka
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const links = (className: string) =>
    navLinks.map((link) => (
      <li key={link.href}>
        <Link
          href={link.href}
          className={className}
          aria-current={pathname === link.href ? "page" : undefined}
          target={link.external ? "_blank" : undefined}
          rel={link.external ? "noopener noreferrer" : undefined}
          onClick={() => setIsOpen(false)}
        >
          {link.label}
        </Link>
      </li>
    ));

  return (
    <div className={`${s.theme} ${headingFont.variable}`}>
      <nav className={s.nav}>
        <div className={s.navInner}>
          <Link href="/" className={s.brand}>
            <Image src="/logo.PNG" alt="Logo DEMUSTAR" width={60} height={60} priority />
            <div>
              <p className={s.brandName}>DEMUSTAR</p>
              <p className={s.brandSub}>POLTEKIMIPAS</p>
            </div>
          </Link>

          <ul className={s.navList}>{links(s.navLink)}</ul>

          <button
            type="button"
            className={s.menuButton}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {isOpen && <div className={s.backdrop} onClick={() => setIsOpen(false)} />}

      <div className={`${s.mobilePanel} ${isOpen ? s.mobilePanelOpen : ""}`}>
        <ul>{links(s.mobileLink)}</ul>
        <p className={s.mobileFoot}>© 2026 DEMUSTAR poltekimipas</p>
      </div>
    </div>
  );
}
