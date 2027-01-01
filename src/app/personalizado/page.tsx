import type { Metadata } from "next";
import { getProductsByCategory } from "@/lib/catalog";
import { PELUCHES, PELUCHES_CATEGORY } from "@/data/peluches";
import ArmaTuRamo from "@/components/ramo/ArmaTuRamo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Arma tu ramo en 3D | Flores personalizadas en Cusco",
  description: "Elige tus rosas, girasoles, papel coreano, lazo y peluche, mira tu ramo en 3D y pídelo con entrega en Cusco.",
  alternates: { canonical: "/personalizado" },
};

export default async function PersonalizadoPage({ searchParams }: { searchParams: Promise<{ r?: string | string[] }> }) {
  const { r } = await searchParams;
  const disponibles = new Set((await getProductsByCategory(PELUCHES_CATEGORY.slug)).filter((p) => p.stock !== 0).map((p) => p.slug));
  const peluches = PELUCHES.filter((p) => disponibles.has(p.slug)).map(({ n, slug, name }) => ({ n, slug, name }));
  return <ArmaTuRamo peluches={peluches} codigo={typeof r === "string" ? r : undefined} />;
}
