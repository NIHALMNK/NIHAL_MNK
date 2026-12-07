import { Background } from "@/components/site/background";
import { Cursor } from "@/components/site/cursor";
import { Motion } from "@/components/site/motion";
import { Nav } from "@/components/site/nav";
import { getSettings } from "@/sanity/fetch";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Background />
      <Cursor />
      <Nav settings={settings} />
      <main id="main" className="relative z-[1]">
        {children}
      </main>
      <Motion />
    </>
  );
}
