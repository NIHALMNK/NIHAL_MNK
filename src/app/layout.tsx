import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Syne } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-syne", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Labels only: not preloaded, so the hero fonts get the bandwidth first.
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0c12" },
    { media: "(prefers-color-scheme: light)", color: "#eceff4" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${syne.variable} ${inter.variable} ${mono.variable}`}
    >
      <body>
        {/* next-themes injects a blocking script that sets data-theme before first paint (no flash). */}
        <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem={false} storageKey="nk-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
