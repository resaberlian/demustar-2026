import Image from "next/image";
import Link from "next/link";
import { headingFont } from "./fonts";
import { Instagram } from "./icons";
import { navLinks } from "./links";
import type { Program } from "./HomeSections";
import s from "./home.module.css";

const socials = ["@demustar_poltekimipas", "@poltekimipas.id"];

// Pola titik hiasan: baris melengkung, titik membesar di tengah lalu mengecil ke tepi
const dots = Array.from({ length: 26 * 13 }, (_, n) => {
  const i = n % 26;
  const j = Math.floor(n / 26);
  const size = Math.sin((Math.PI * (i + 1)) / 27) * Math.sin((Math.PI * (j + 1)) / 14);
  return {
    x: i * 23 + j * 7,
    y: Math.round(250 - i * 3 - i * i * 0.36 + j * 19),
    r: Number((size * 7).toFixed(1)),
  };
}).filter((d) => d.r > 0.6);

function DotPattern({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 680 500" aria-hidden="true">
      {dots.map((d) => (
        <ellipse key={`${d.x}-${d.y}`} rx={d.r} ry={Number((d.r * 0.75).toFixed(1))} transform={`translate(${d.x} ${d.y}) rotate(-30)`} />
      ))}
    </svg>
  );
}

export default function HomeFooter({ programs }: { programs: Program[] | null }) {
  const gallery = (programs ?? []).filter((p) => p.image_url).slice(0, 6);

  return (
    <footer className={`${s.theme} ${headingFont.variable} ${s.footer}`}>
      <DotPattern className={s.dotsLeft} />
      <DotPattern className={s.dotsRight} />

      <div className={`${s.container} ${s.footerGrid}`}>
        <div>
          <div className={s.footerLogos}>
            <Image src="/logo.PNG" alt="Logo DEMUSTAR" width={80} height={80} />
            <Image src="/Poltekpin.png" alt="Logo Poltekpin" width={64} height={64} />
          </div>
          <h3 className={s.footerName}>Politeknik Imigrasi dan Pemasyarakatan</h3>
          <p>
            Dewan Musyawarah Taruna sebagai wadah aspirasi dan representasi taruna Politeknik Imigrasi dan Pemasyarakatan.
          </p>
        </div>

        <div>
          <h4 className={s.footerTitle}>DEMUSTAR</h4>
          <ul className={s.footerMenu}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={s.footerLink}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={s.footerTitle}>Ikuti Kami:</h4>
          <ul className={s.socials}>
            {socials.map((name) => (
              <li key={name}>
                {/* Kedua akun memakai tautan yang sama, sesuai situs asli */}
                <a href="https://instagram.com/demustar_poltekimipas" target="_blank" rel="noopener noreferrer">
                  <span className={s.socialIcon}><Instagram size={18} /></span>
                  <span>{name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={s.footerTitle}>Program Kerja</h4>
          <ul className={s.gallery}>
            {gallery.map((p) => (
              <li key={p.id}>
                <Link href={`/program-kerja/${p.slug}`}>
                  <Image src={p.image_url} alt={p.nama_program} fill sizes="120px" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={s.footerBottom}>
        <p className={s.container}>© 2026 - Demustar - Politeknik Imigrasi dan Pemasyarakatan</p>
      </div>
    </footer>
  );
}
