import Image from "next/image";
import { testimonials } from "@/data/testimonials";

export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="text-center mb-8">
        <h2 className="font-display text-2xl text-brand-teal">Clientes que ya confiaron en nosotros</h2>
        <p className="mt-1 text-foreground/60">Entregas reales en Cusco, con amor en cada detalle.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {testimonials.map((t, i) => (
          <div key={i} className="relative aspect-square overflow-hidden rounded-xl bg-brand-neutral">
            <Image
              src={t.image}
              alt={t.caption ?? "Cliente de Detalles Cusco"}
              fill
              sizes="(min-width: 640px) 25vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
