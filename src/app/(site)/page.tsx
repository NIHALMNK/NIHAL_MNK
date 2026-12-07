import { About } from "@/components/sections/about";
import { Achievements } from "@/components/sections/achievements";
import { Blog } from "@/components/sections/blog";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero, Marquee } from "@/components/sections/hero";
import { Process } from "@/components/sections/process";
import { Services } from "@/components/sections/services";
import { Skills } from "@/components/sections/skills";
import { Work } from "@/components/sections/work";
import { HomeJsonLd } from "@/components/json-ld";
import { getHome, getSettings } from "@/sanity/fetch";

export default async function HomePage() {
  const [settings, home] = await Promise.all([getSettings(), getHome()]);
  const s = settings.sections;
  return (
    <>
      <HomeJsonLd settings={settings} services={home.services} />
      <Hero settings={settings} />
      <Marquee items={settings.marquee} />
      <Services heading={s.services} services={home.services} />
      <Work heading={s.work} projects={home.projects} />
      <Experience heading={s.experience} experience={home.experience} stats={home.stats} education={home.education} />
      <Skills heading={s.skills} groups={home.skills} />
      <Process heading={s.process} steps={settings.processSteps} />
      <Achievements heading={s.achievements} items={home.achievements} />
      <Blog heading={s.blog} posts={home.posts} />
      <About settings={settings} />
      <Contact settings={settings} services={home.services} />
    </>
  );
}
