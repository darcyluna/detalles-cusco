import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPublishedProducts } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { reservasAbiertas, SV_CATEGORIAS, SV_FRANJAS, SV_PRINCIPAL, SV_PRECIO_HOY_HASTA, SV_GARANTIA, hoyLima } from "@/lib/san-valentin";
import MarcaReserva from "./MarcaReserva";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "San Valentín en Cusco: reserva tus flores para el 12, 13 y 14 de febrero",
  description:
    "Reserva hoy tu ramo de San Valentín y lo entregamos el 12, 13 o 14 de febrero en Cusco, en el horario que elijas. Paga con Yape o Plin.",
  alternates: { canonical: "/san-valentin" },
};

export default async function SanValentinPage({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  const { vista } = await searchParams;
  const previa = vista === "previa";
  if (!reservasAbiertas() && !previa) notFound();

  const products = (await getAllPublishedProducts())
    .filter((p) => SV_CATEGORIAS.includes(p.categorySlug) && !p.priceOnRequest && p.price > 0 && p.stock !== 0)
    .sort((a, b) => (a.slug === SV_PRINCIPAL ? -1 : b.slug === SV_PRINCIPAL ? 1 : a.price - b.price));
  const precioDeHoy = hoyLima() <= SV_PRECIO_HOY_HASTA;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <MarcaReserva />
      {previa && (
        <p className="mb-3 rounded-md bg-brand-sun/20 px-3 py-2 text-xs font-semibold text-[#1c2b28]">
          Vista previa: esta página se abre al público el lunes 11 de enero.
        </p>
      )}
      <h1 className="font-display text-2xl font-bold text-brand-coral sm:text-3xl">San Valentín: reserva tu detalle ❤️</h1>
      <p className="mt-1 text-sm font-medium text-[#1c2b28]">
        Tres días de San Valentín: lo entregamos el viernes 12, el sábado 13 o el domingo 14 de febrero, en el horario que elijas.
      </p>
      <p className="mt-0.5 text-sm text-[#1c2b28]">
        ¿Tu persona favorita trabaja? Sorpréndela el viernes 12 en su oficina, antes del fin de semana.
      </p>
      {precioDeHoy && (
        <p className="mt-0.5 text-sm font-semibold text-brand-teal">Reserva antes del 31 de enero con el precio de hoy.</p>
      )}
      <p className="mt-0.5 text-sm text-[#1c2b28]/65">Precio sin envío · Envío desde S/ 10 · Yape o Plin</p>

      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <section className="mt-8 rounded-2xl bg-white p-4 text-sm text-[#1c2b28] shadow-sm sm:p-5">
        <h2 className="font-display text-lg font-bold text-brand-teal">Cómo funciona la reserva</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Elige tu detalle, toca «Pedir» y en el pedido escoge el 12, el 13 o el 14 de febrero.</li>
          <li>Horarios de entrega: {SV_FRANJAS.join(", ")}. Esos tres días no hay entrega en 1 hora.</li>
          <li>El viernes 12 (entregas en el trabajo) se reserva hasta el jueves 11 a las 6 p. m.</li>
          <li>{SV_GARANTIA}</li>
          <li>Pagas el 100 % con Yape o Plin para asegurar tu reserva.</li>
          <li>Reservas hasta el 12 de febrero.</li>
          <li>Si cancelas, te devolvemos tu dinero. Si tu ramo ya está armado, primero te ofrecemos otra fecha.</li>
        </ul>
      </section>
    </div>
  );
}
