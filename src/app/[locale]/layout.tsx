import type { Metadata } from "next";
import { Open_Sans, Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import { isValidLocale, locales } from "@/i18n/config";
import "./globals.css";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = isValidLocale(locale) ? locale : "fr";
  
  const titles: Record<string, string> = {
    fr: "DevisIA | Qualification de leads et devis automatiques",
    es: "DevisIA | Calificacion de leads y presupuestos automaticos",
    en: "DevisIA | Lead qualification and automatic quotes"
  };
  
  const descriptions: Record<string, string> = {
    fr: "DevisIA transforme vos visiteurs en prospects qualifiés avec un chatbot IA qui génère des devis PDF instantanés.",
    es: "DevisIA transforma tus visitantes en prospectos calificados con un chatbot de IA que genera presupuestos PDF instantáneos.",
    en: "DevisIA transforms your visitors into qualified leads with an AI chatbot that generates instant PDF quotes."
  };
  
  return {
    title: titles[lang] || titles.fr,
    description: descriptions[lang] || descriptions.fr,
  };
}

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  
  if (!isValidLocale(locale)) {
    notFound();
  }

  return (
    <html lang={locale}>
      <body className={`${poppins.variable} ${openSans.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
