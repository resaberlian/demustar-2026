import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ProgramCover from "./ProgramCover";
import Reveal from "./Reveal";
import { ArrowUpRight, Icon, Instagram } from "./icons";
import s from "./home.module.css";

export interface Program {
  id: number | string;
  slug: string;
  nama_program: string;
  deskripsi_program: string | null;
  image_url: string;
  penanggung_jawab: string | null;
}

const entities: Record<string, string> = {
  "&nbsp;": " ", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&amp;": "&",
};

// Deskripsi disimpan sebagai HTML. Tag-nya disembunyikan saat tampil, datanya tidak diubah.
const plainText = (html: string | null) =>
  (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|lt|gt|quot|#39|amp);/g, (e) => entities[e])
    .replace(/\s+/g, " ")
    .trim();

export function HeroSection() {
  return (
    <section id="beranda" className={s.hero}>
      <div className={s.heroPhoto}>
        <Image
          src="/assets/1.jpeg"
          alt="Background DEMUSTAR poltekimipas"
          fill
          priority
          sizes="100vw"
        />
      </div>

      <div className={s.heroContent}>
        <span className={s.heroTag}>Parlemen Absolut</span>
        <h1 className={s.heroTitle}>Selamat Datang di Demustar</h1>
        <h2 className={s.heroSubtitle}>Politeknik Imigrasi dan Pemasyarakatan</h2>
        <p>
          <strong>Dewan Musyawarah Taruna Poltekimipas</strong> adalah wadah aspirasi dan representasi taruna dalam menyuarakan kepentingan bersama.
        </p>
        <p>
          Kami hadir sebagai parlemen yang <strong>Aspiratif, Kolaboratif, dan Solutif</strong> untuk menciptakan lingkungan kampus yang lebih baik.
        </p>
        <div className={s.heroValues}>
          <span>Aspiratif</span> <i>•</i> <span>Kolaboratif</span> <i>•</i> <span>Solutif</span>
        </div>
      </div>

      <div className={s.heroStrip}>
        <div className={s.stripMain}>
          <div>
            <h3 className={s.stripTitle}>Sampaikan Aspirasi Anda</h3>
            <p>Temukan layanan yang anda butuhkan disini!</p>
          </div>
          <a
            className={`${s.button} ${s.buttonLight}`}
            href="https://docs.google.com/forms/d/e/1FAIpQLSe4VFTHU4H6u60ePmcpdBLWS6GFjhPdUpUf7eHXcyQn0NSEsg/viewform?pli=1"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>SALUR - Form Aspirasi</span>
            <ArrowUpRight />
          </a>
        </div>

        <div className={s.stripCell}>
          <h3 className={s.stripTitle}>Ikuti Media Sosial Kami</h3>
          <a
            className={s.stripSocial}
            href="https://instagram.com/demustar_poltekimipas"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Instagram size={28} />
            <div>
              <p>@demustar_poltekimipas</p>
              <p>Instagram</p>
            </div>
          </a>
        </div>

        <div className={s.stripCell}>
          <h4 className={s.stripTitle}>DEMUSTAR POLTEKIMIPAS</h4>
          <p>
            Dewan Musyawarah Taruna sebagai wadah aspirasi dan representasi taruna Politeknik Imigrasi dan Pemasyarakatan.
          </p>
        </div>
      </div>
    </section>
  );
}

const features: { icon: ReactNode; title: string; desc: string }[] = [
  {
    icon: <path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />,
    title: "Aspiratif",
    desc: "Menampung dan menyuarakan setiap aspirasi taruna dengan penuh tanggung jawab.",
  },
  {
    icon: <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />,
    title: "Kolaboratif",
    desc: "Bekerja sama dengan seluruh stakeholder untuk kemajuan bersama.",
  },
  {
    icon: <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
    title: "Solutif",
    desc: "Memberikan solusi konkret untuk setiap permasalahan yang ada.",
  },
];

export function FeatureSection() {
  return (
    <section className={s.features}>
      <div className={`${s.container} ${s.featureGrid}`}>
        {features.map((f) => (
          <div key={f.title} className={s.feature}>
            <Icon size={66} stroke={1}>{f.icon}</Icon>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
            <span className={s.ornament} aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section className={`${s.section} ${s.about}`}>
      <div className={`${s.container} ${s.aboutGrid}`}>
        <div className={s.aboutPhoto}>
          <Image
            src="/assets/1.jpeg"
            alt="DEMUSTAR poltekimipas"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
          <div className={s.aboutHover}>
            <div>DEMUSTAR</div>
            <p>Dewan Musyawarah Taruna</p>
            <p>Politeknik Pengayoman Indonesia</p>
          </div>
        </div>

        <div className={s.aboutText}>
          <span className={s.eyebrow}>Profil Singkat</span>
          <h2 className={s.heading}>Tentang Demustar poltekimipas</h2>
          <p>
            <strong>Demustar poltekimipas</strong> merupakan kelanjutan dari{" "}
            <strong>Badan Perwakilan Taruna Poltekip</strong> dan{" "}
            <strong>Demustar Poltekim</strong> yang resmi berdiri pada{" "}
            <strong>5 Juni 2025</strong>.
          </p>
          <p>
            Sebagai <strong>Dewan Perwakilan Taruna</strong>, Demustar memiliki{" "}
            <strong>fungsi legislatif</strong> di lingkungan Taruna Politeknik Pengayoman Indonesia, berperan dalam
            menyalurkan aspirasi, merumuskan kebijakan, serta mengawal kepentingan taruna.
          </p>
          <Link href="/profil" className={s.button}>
            <span>Baca selengkapnya</span>
            <ArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ProgramSection({ programs }: { programs: Program[] | null }) {
  // Ada laporan kegiatan yang tersimpan di tabel program_kerja. Di sini hanya program kerja yang tampil.
  const featured = (programs ?? []).filter((p) => !/^\s*laporan\b/i.test(p.nama_program)).slice(0, 3);

  return (
    <section className={`${s.section} ${s.program}`}>
      <div className={s.container}>
        <div className={s.programHead}>
          <div>
            <span className={s.eyebrow}>Program Unggulan</span>
            <h2 className={s.heading}>Program Kerja DEMUSTAR</h2>
            <p>
              Program kerja Demustar sebagai wujud pelaksanaan fungsi legislatif dan
              pengawasan aspirasi Taruna Politeknik Pengayoman Indonesia.
            </p>
          </div>
          <Link href="/program-kerja" className={s.button}>
            <span>Lihat Semua Program Kerja</span>
            <ArrowUpRight />
          </Link>
        </div>

        {featured.length > 0 && (
          <Reveal className={s.programGrid}>
            {featured.map((p, i) => {
              const main = i === 0;
              const shortTitle = p.nama_program.length <= 45;
              return (
                <Link
                  key={p.id}
                  href={`/program-kerja/${p.slug}`}
                  className={main ? `${s.card} ${s.cardMain}` : s.card}
                >
                  <ProgramCover
                    src={p.image_url}
                    alt={p.nama_program}
                    sizes={main ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 640px) 300px, 100vw"}
                  />
                  <div className={s.cardBody}>
                    <span className={s.status}>Aktif</span>
                    <h2>{p.nama_program}</h2>
                    <p className={!main && shortTitle ? `${s.cardDesc} ${s.cardDescLong}` : s.cardDesc}>
                      {plainText(p.deskripsi_program)}
                    </p>
                    <div className={s.cardMeta}>
                      <span>PJ: {p.penanggung_jawab}</span>
                      <span className={s.cardMore}>
                        <span className={main ? undefined : s.srOnly}>Lihat Detail</span>
                        <ArrowUpRight size={main ? 18 : 22} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </Reveal>
        )}
      </div>
    </section>
  );
}
