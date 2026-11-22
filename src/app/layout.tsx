import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Sans, IBM_Plex_Mono, Vazirmatn } from "next/font/google";
import "./globals.css";

const display = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["wdth"],
});

const sans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  axes: ["wdth"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-utility",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const farsi = Vazirmatn({
  variable: "--font-fa",
  subsets: ["arabic"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "Danyal Moghadam Doust — Power systems & machine learning",
  description:
    "Power electrical engineer and machine-learning researcher based in Ahvaz, Iran. Grid forecasting, EV charging, substations and applied AI.",
};

export const viewport: Viewport = {
  themeColor: "#d6d7d2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} ${farsi.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
