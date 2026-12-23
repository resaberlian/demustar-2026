import { supabase } from "../src/lib/supabase";
import { headingFont } from "../components/home/fonts";
import HomeFooter from "../components/home/HomeFooter";
import {
  AboutSection,
  FeatureSection,
  HeroSection,
  LocationSection,
  ProgramSection,
} from "../components/home/HomeSections";
import s from "../components/home/home.module.css";

export default async function Home() {
  // Ambil data dari database (JANGAN DIUBAH INI)
  const { data: programs } = await supabase
    .from("program_kerja")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className={`${s.theme} ${s.page} ${headingFont.variable}`}>
      <HeroSection />
      <FeatureSection />
      <AboutSection />
      <ProgramSection programs={programs} />
      <LocationSection />
      <HomeFooter programs={programs} />
    </div>
  );
}
