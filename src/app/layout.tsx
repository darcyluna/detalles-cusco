import type { Metadata, Viewport } from "next";
import { Poppins, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import Analytics from "@/components/Analytics";
import SiteChatWidget from "@/components/SiteChatWidget";
import MobileOrderBar from "@/components/MobileOrderBar";
import { CartProvider } from "@/lib/cart-context";
import { BUSINESS_NAME } from "@/lib/business";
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
    default: "Flores a domicilio en Cusco en 1 hora | Detalles Cusco",
    template: "%s | Detalles Cusco",
  },
  description:
    "Florería en Cusco con delivery propio: ramos, rosas, girasoles y regalos entregados en 1 hora en Cusco ciudad. Pide por WhatsApp y paga con Yape o Plin.",
  keywords: [
    "flores Cusco",
    "regalos Cusco",
    "delivery de flores Cusco",
    "detalles Cusco",
    "regalos a domicilio Cusco",
    "florería Cusco",
    "flores a domicilio Cusco",
    "ramos de flores Cusco",
    "florería cerca de mí Cusco",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "Detalles Cusco",
    url: SITE_URL,
  },
  robots: { index: true, follow: true },
  // Código de Google Search Console (opción "Etiqueta HTML"). Se pone en
  // Vercel como NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION; vacío no imprime nada.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "FlowerShop",
  name: BUSINESS_NAME,
  image: `${SITE_URL}/logo-detalles-cusco.png`,
  url: SITE_URL,
  telephone: `+${WHATSAPP_NUMBER}`,
  priceRange: "S/ 29.90 - S/ 250",
  currenciesAccepted: "PEN",
  paymentAccepted: "Yape, Plin, tarjeta",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Av. Micaela Bastidas 404",
    addressLocality: "Cusco",
    addressRegion: "Cusco",
    addressCountry: "PE",
  },
  // Distritos donde entregamos (ver src/lib/delivery.ts).
  areaServed: ["Cusco", "Wanchaq", "Santiago", "San Sebastián", "San Jerónimo", "Saylla", "Poroy"].map(
    (name) => ({ "@type": "City", name }),
  ),
  // Horario real de la tienda (STORE_HOURS). Los pedidos por WhatsApp se
  // reciben a toda hora, pero Google debe mostrar cuándo se puede recoger.
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "08:30",
    closes: "20:30",
  },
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
          <main className="flex-1 pb-16 md:pb-0">{children}</main>
          <Footer />
          <div className="hidden md:block">
            <WhatsAppButton />
            <SiteChatWidget />
          </div>
          <MobileOrderBar />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
