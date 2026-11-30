import type { Metadata, Viewport } from "next";
import { Anton, Archivo } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Display: condensed poster grotesk for headlines and big prices.
const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// Text + UI: variable grotesk, wide enough to stay legible at small sizes.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "Sharp cuts, clean fades, hot towel shaves in Brooklyn. Pick your barber and book a chair in under a minute.";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: "FADE Barbershop | Book a cut in under a minute",
    template: "%s | FADE Barbershop",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "FADE Barbershop",
    title: "FADE Barbershop",
    description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f4f1ea",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anton.variable} ${archivo.variable}`}>
      {/* Chrome lives in app/(site)/layout.tsx and app/admin/layout.tsx. */}
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
