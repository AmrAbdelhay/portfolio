import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amr Ahmed Abdelhay | Digital Marketing & Brand Growth",
  description: "Explore Amr’s work in Meta advertising, Arabic content and video for Noga Home, RS and Aleem.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
