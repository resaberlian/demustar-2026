import Image from "next/image";
import Link from "next/link";
import { headingFont } from "./fonts";
import { Instagram, Pin } from "./icons";
import { navLinks } from "./links";
import type { Program } from "./HomeSections";
import s from "./home.module.css";

const socials = ["@demustar_poltekimipas", "@poltekimipas.id"];

// Pola titik hiasan: baris melengkung, titik membesar di tengah lalu mengecil ke tepi.
// Digabung jadi satu path supaya ringan dan tidak menambah ratusan elemen ke halaman.
const dotsPath = Array.from({ length: 26 * 13 }, (_, n) => {
  const i = n % 26;
  const j = Math.floor(n / 26);
  const size = Math.sin((Math.PI * (i + 1)) / 27) * Math.sin((Math.PI * (j + 1)) / 14);
  const rx = Number((size * 7).toFixed(1));
  if (rx <= 0.6) return "";
  const ry = Number((rx * 0.75).toFixed(1));
  const y = Math.round(250 - i * 3 - i * i * 0.36 + j * 19);
  return `M${(i * 23 + j * 7 - rx).toFixed(1)} ${y}a${rx} ${ry} 0 1 0 ${(rx * 2).toFixed(1)} 0a${rx} ${ry} 0 1 0 ${(-rx * 2).toFixed(1)} 0`;
}).join("");

function DotPattern({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 680 500" aria-hidden="true">
      <path d={dotsPath} />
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
          <p className={s.socialLabel}>Ikuti Kami:</p>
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
          <h4 className={s.footerTitle}>Lokasi</h4>
          <div className={s.map}>
            <iframe
              title="Lokasi"
              loading="lazy"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.696055825076!2d106.6428042!3d-6.171435799999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f93c8580d1bf%3A0xa0d36ca7daaea455!2sKampus%20POLTEKIP%20dan%20POLTEKIM%20Tangerang!5e0!3m2!1sid!2sid!4v1770710408974!5m2!1sid!2sid"
            />
          </div>
          <p className={s.address}>
            <Pin />
            <span>Tanah Tinggi, Kec. Tangerang, Kota Tangerang, Banten 15119</span>
          </p>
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
