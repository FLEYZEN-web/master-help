import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { getServices, getSettings } from "@/lib/storage";
import { getDynamicServicePages, parseOpeningHours } from "@/lib/catalog-helpers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileCallBar } from "@/components/MobileCallBar";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F8F7F4",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    `https://${settings.domain}`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `Муж на час Минск — расценки на работы от ${settings.minPriceByn} рублей | ${settings.brandName}`,
      template: `%s | ${settings.brandName}`,
    },
    description:
      "Услуги «Муж на час» в Минске и Минском районе. Сантехник, электрик, сборка мебели, подключение техники, ремонт окон и дверей. Бесплатный выезд за 30–40 минут, гарантия.",
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "ru_BY",
      siteName: settings.brandName,
      title: `Муж на час Минск — от ${settings.minPriceByn} руб | ${settings.brandName}`,
      description:
        "Сантехник, электрик, сборка мебели и мелкий бытовой ремонт в Минске. Приезд за 30–40 минут, официальный акт и гарантия.",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const servicePages = getDynamicServicePages(services);
  const { opens, closes } = parseOpeningHours(settings.workHours);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: `${settings.brandName} — Муж на час Минск`,
    url: `https://${settings.domain}/`,
    telephone: settings.phonePrimary,
    email: settings.email,
    priceRange: "BYN",
    areaServed: {
      "@type": "City",
      name: "Минск",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens,
        closes,
      },
    ],
  };

  return (
    <html lang="ru" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#171A1F] overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#171A1F] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none focus:ring-2 focus:ring-[#C24614]"
        >
          Перейти к основному содержимому
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Header settings={settings} servicePages={servicePages} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer settings={settings} servicePages={servicePages} />
        <MobileCallBar settings={settings} />
      </body>
    </html>
  );
}
