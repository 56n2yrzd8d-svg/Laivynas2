import type { Metadata } from "next";
import {
  Archivo,
  Cormorant_Garamond,
  Inter,
  Montserrat,
  Petit_Formal_Script,
} from "next/font/google";
import "./globals.css";

// Pagrindinis šriftas — sodrus „grotesque" (panašus į LAIVYNAS logotipą).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

// Pagrindinis svetainės šriftas — toks pat kaip laivynas.lt (Montserrat).
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

// Dekoratyvinis „script" šriftas — kaip laivynas.lt (Petit Formal Script).
const petitFormalScript = Petit_Formal_Script({
  variable: "--font-script",
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Laivynas — gamintojų katalogas",
  description:
    "Finval, Linder ir Terhi laivų modeliai. Interaktyvi peržiūra, specifikacijos ir flotilės scena.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="lt"
      className={`${archivo.variable} ${cormorant.variable} ${inter.variable} ${montserrat.variable} ${petitFormalScript.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
