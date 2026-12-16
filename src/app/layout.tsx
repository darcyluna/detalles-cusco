import type { Metadata, Viewport } from "next";
import { Poppins, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import Analytics from "@/components/Analytics";
import SiteChatWidget from "@/components/SiteChatWidget";
import { CartProvider } from "@/lib/cart-context";
import { BUSINESS_NAME, BUSINESS_ADDRESS } from "@/lib/business";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { SITE_URL, INSTAGRAM_URL, FACEBOOK_URL, TIKTOK_URL } from "@/lib/site";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const viewport: Viewport = {
  themeColor: "#015758",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Detalles Cusco | Flores, Regalos y Delivery en Cusco",
    template: "%s | Detalles Cusco",
  },
  description:
    "Detalles Cusco: vendemos momentos. Flores, cestas y regalos personalizados con delivery propio en Cusco. Pide por WhatsApp.",
  keywords: [
    "flores Cusco",
    "regalos Cusco",
    "delivery de flores Cusco",
    "detalles Cusco",
    "regalos a domicilio Cusco",
    "florería Cusco",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "Detalles Cusco",
    url: SITE_URL,
  },
  robots: { index: true, follow: true },
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "FlowerShop",
  name: BUSINESS_NAME,
  image: `${SITE_URL}/logo-detalles-cusco.png`,
  url: SITE_URL,
  telephone: `+${WHATSAPP_NUMBER}`,
  priceRange: "S/ 85 - S/ 250",
  address: {
    "@type": "PostalAddress",
    streetAddress: BUSINESS_ADDRESS,
    addressLocality: "Cusco",
    addressCountry: "PE",
  },
  areaServed: "Cusco, Perú",
  openingHours: "Mo-Su 00:00-23:59",
  sameAs: [INSTAGRAM_URL, FACEBOOK_URL, TIKTOK_URL],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${poppins.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-brand-cream text-foreground">
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <Analytics />
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppButton />
          <SiteChatWidget />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
