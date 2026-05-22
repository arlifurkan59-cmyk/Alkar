import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.alkarboxing.com"),
  title: {
    default: "Alkar Boks Atletik Performans | Çorlu Boks",
    template: "%s | Alkar Boks Atletik Performans",
  },
  description:
    "Çorlu boks ve Alkar Boks atletik performans odaklı profesyonel antrenman merkezi. Boks, atletik performans ve birebir gelişim programları ile disiplinli eğitim.",
  applicationName: "Alkar Boxing",
  keywords: [
    "alkar boks",
    "çorlu boks",
    "çorlu boks salonu",
    "çorlu boks kursu",
    "alkar boks atletik performans",
    "çorlu atletik performans",
    "tekirdağ boks salonu",
    "aile boks salonu",
    "birebir boks dersi çorlu",
    "togan sürmenelioğlu",
  ],
  authors: [{ name: "Alkar Boxing" }],
  creator: "Alkar Boxing",
  publisher: "Alkar Boxing",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  alternates: {
    canonical: "/",
    languages: {
      "tr-TR": "/",
    },
  },
  icons: {
    icon: [{ url: "/favicon.ico" }],
    apple: [{ url: "/favicon.ico" }],
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Alkar Boxing",
    title: "Alkar Boks Atletik Performans | Çorlu Boks",
    description:
      "Çorlu boks hedefin için Alkar Boks atletik performans programları, teknik gelişim ve disiplinli salon sistemi seni bekliyor.",
    url: "/",
    images: [
      {
        url: "https://www.alkarboxing.com/opengraph-image.jpg",
        alt: "Alkar Boxing corlu boks antrenmani",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Alkar Boks Atletik Performans | Çorlu Boks",
    description:
      "Çorlu boks ve Alkar Boks atletik performans programlarıyla güç, teknik ve kondisyonunu aynı anda geliştir.",
    images: ["https://www.alkarboxing.com/opengraph-image.jpg"],
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  category: "sports",
  other: {
    "geo.region": "TR-59",
    "geo.placename": "Corlu",
  },
};

export const viewport: Viewport = {
  themeColor: "#071321",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
