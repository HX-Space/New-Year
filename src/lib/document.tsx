import type { Metadata, Viewport } from "next";
import { Figtree, IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { copy, type Lang } from "./copy";
import "@/app/globals.css";

const latin = Figtree({ subsets: ["latin"], variable: "--latin", adjustFontFallback: false }); // its Arial fallback would take over the Arabic text
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600", "700"], variable: "--arabic" });

export const viewport: Viewport = { themeColor: "#0b4a50" };

export const metadataFor = (lang: Lang): Metadata => ({
  title: copy[lang].title,
  description: copy[lang].intro,
  robots: { index: false },
});

export function Document({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${latin.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
