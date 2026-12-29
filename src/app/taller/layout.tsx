import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Taller",
  robots: { index: false, follow: false },
  manifest: "/taller.webmanifest",
  icons: { apple: "/icono-taller-iphone.png" },
  appleWebApp: { capable: true, title: "Taller", statusBarStyle: "default" },
};

/** Chrome puede ofrecer la instalación antes de que cargue React: se guarda para el botón "Instalar". */
const saveInstallPrompt = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.tallerInstall=e;dispatchEvent(new Event("taller-install"))})`;

export default function TallerLayout({ children }: LayoutProps<"/taller">) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: saveInstallPrompt }} />
      {children}
    </>
  );
}
