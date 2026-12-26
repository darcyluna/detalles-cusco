import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Taller",
  robots: { index: false, follow: false },
  manifest: "/taller.webmanifest",
  appleWebApp: { capable: true, title: "Taller", statusBarStyle: "default" },
};

export default function TallerLayout({ children }: LayoutProps<"/taller">) {
  return children;
}
