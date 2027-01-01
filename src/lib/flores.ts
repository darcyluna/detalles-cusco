/** Flores que puede elegir quien recibe un regalo, con una foto real de la tienda. */
export const FLORES = [
  { id: "rosas", nombre: "Rosas", gusto: "las rosas", foto: "/real/v17.jpg", busca: /\brosas?\b/i },
  { id: "girasoles", nombre: "Girasoles", gusto: "los girasoles", foto: "/real/v04.jpg", busca: /girasol/i },
  { id: "lirios", nombre: "Lirios", gusto: "los lirios", foto: "/real/i5423.jpg", busca: /\blirios?\b/i },
  { id: "gerberas", nombre: "Gerberas", gusto: "las gerberas", foto: "/real/v07.jpg", busca: /gerbera/i },
  { id: "eternas", nombre: "Rosas eternas", gusto: "las rosas eternas", foto: "/real/v06.jpg", busca: /etern/i },
  { id: "todas", nombre: "Me gustan todas", gusto: "", foto: "/real/i5483.jpg", busca: /./ },
] as const;

export type FlorId = (typeof FLORES)[number]["id"];

export const florPorId = (id: unknown) => FLORES.find((f) => f.id === id);

type Ramo = { slug: string; name: string; resumen?: string; includes: string[]; price: number; stock?: number; priceOnRequest?: boolean; categorySlug: string };

/** Un ramo del catálogo que lleva esa flor, con precio y disponible. Primero los que la tienen en el nombre. */
export function ramoSugerido<T extends Ramo>(flor: string | null | undefined, productos: T[]): T | undefined {
  const f = florPorId(flor);
  if (!f || f.id === "todas") return undefined;
  const eterno = /etern/i;
  const disponibles = productos.filter(
    (p) =>
      !p.priceOnRequest &&
      p.price > 0 &&
      p.stock !== 0 &&
      p.categorySlug !== "graduaciones" &&
      (f.id === "eternas" || !eterno.test(`${p.slug} ${p.categorySlug}`))
  );
  return (
    disponibles.find((p) => f.busca.test(p.name)) ??
    disponibles.find((p) => f.busca.test(`${p.resumen ?? ""} ${p.includes.join(" ")} ${p.slug} ${p.categorySlug}`))
  );
}
