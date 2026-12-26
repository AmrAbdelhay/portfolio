import type { Metadata } from "next";
import "@fontsource-variable/cairo";
import { PortfolioInteractions } from "./interaction";
import { ArabicProvider } from "./language";
import { isArabic } from "./locale";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amr Ahmed Abdelhay | Digital Marketing & Brand Growth",
  description: "Explore Amr’s work in Meta advertising, content writing and video for Noga Home, RS and Aleem.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const ar = await isArabic();
  return <html lang={ar ? "ar" : "en"} dir={ar ? "rtl" : "ltr"}><body><ArabicProvider value={ar}><PortfolioInteractions>{children}</PortfolioInteractions></ArabicProvider></body></html>;
}
