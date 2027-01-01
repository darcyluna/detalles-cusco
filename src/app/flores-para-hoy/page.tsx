import { PELUCHES_CATEGORY } from "@/data/peluches";
import type { Metadata } from "next";
import { getAllPublishedProducts } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Flores con entrega hoy en Cusco, en 1 hora",
  description: "Ramos, cajas y peluches que te llevamos hoy mismo en Cusco ciudad, en 1 hora. Paga con Yape o Plin.",
  alternates: { canonical: "/flores-para-hoy" },
};

/** Fecha y hora de Lima (el servidor corre en UTC). */
function ahoraLima() {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date())
    .reduce<Record<string, string>>((a, x) => ({ ...a, [x.type]: x.value }), {});
  return { mesDia: `${p.month}-${p.day}`, hora: Number(p.hour) };
}

function aviso() {
  const { mesDia, hora } = ahoraLima();
  if (mesDia === "12-31") return "Hoy 31 entregamos con hora coordinada: pide temprano y reserva tu hora.";
  if (mesDia === "02-12" || mesDia === "02-13" || mesDia === "02-14") return "Hoy entregamos por turnos (8 a. m.-12 m., 12 m.-4 p. m. o 4-9 p. m.).";
  if (hora >= 21) return "Ya cerramos por hoy: pide ahora y te lo llevamos mañana desde las 8:30 a. m., o coordina una hora con nosotros.";
  return "Pide hasta las 8:30 p. m. y te lo llevamos en 1 hora en Cusco ciudad.";
}

export default async function EntregaHoyPage() {
  const products = (await getAllPublishedProducts())
    .filter((p) => p.categorySlug !== PELUCHES_CATEGORY.slug && !p.priceOnRequest && p.price > 0 && p.stock !== 0)
    .sort((a, b) => a.price - b.price);
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <h1 className="font-display text-2xl font-bold text-brand-teal sm:text-3xl">Entrega hoy</h1>
      <p className="mt-1 text-sm font-medium text-[#1c2b28]">{aviso()}</p>
      <p className="mt-0.5 text-sm text-[#1c2b28]/65">Precio sin envío · Envío desde S/ 10 · Yape o Plin</p>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
