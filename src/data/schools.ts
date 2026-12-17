// Colegios y promociones (plan aprobado por darcy el 16 dic 2026, solo Cusco ciudad).
// Se publica en la web el 18 dic: banner en portada y enlace en el menú.

/** Desde cuándo se muestran el banner y el enlace del menú (hora de Cusco). */
export const SCHOOLS_START = new Date("2026-12-18T00:00:00-05:00");
/** Hasta cuándo (las promos del plan vencen el 31 dic). */
export const SCHOOLS_END = new Date("2027-01-01T00:00:00-05:00");

export function schoolsCampaignActive(now = new Date()) {
  return now >= SCHOOLS_START && now < SCHOOLS_END;
}

export const SCHOOLS_PATH = "/colegios-y-promociones";

export type SchoolPromo = {
  title: string;
  includes: string;
  price: string;
  forWho: string;
  until: string;
  image?: string;
  whatsapp: string;
};

export const SCHOOL_PROMOS: SchoolPromo[] = [
  {
    title: "Gracias, profe",
    includes: "Mini ramo ENAMORA con tarjeta escrita a mano con el nombre del docente.",
    price: "S/ 29,90 · desde 10 unidades, 10 % menos",
    forWho: "Delegados de aula y APAFA",
    until: "Hasta el 23 de diciembre",
    image: "/real/i5469.jpg",
    whatsapp: "Hola, vi la promo Gracias, profe en la web. Quiero cotizar para mi colegio.",
  },
  {
    title: "Ramo de graduación",
    includes: "Ramo ROMANCE con cinta «Promoción 2026».",
    price: "Desde S/ 99,90",
    forWho: "Padres de egresados",
    until: "Hasta el 31 de diciembre",
    image: "/real/i5467.jpg",
    whatsapp: "Hola, vi el Ramo de graduación Promoción 2026 en la web. ¿Me ayudan?",
  },
  {
    title: "Pack Promoción",
    includes: "Corsage + boutonniere para la fiesta de promoción.",
    price: "Precio por WhatsApp",
    forWho: "Comités de promoción",
    until: "Hasta el 31 de diciembre",
    whatsapp: "Hola, vi el Pack Promoción (corsage + boutonniere) en la web. Quiero cotizar.",
  },
  {
    title: "Navidad del personal",
    includes: "Caja Navideña con Flores o Cesta Navideña de Lujo para docentes y personal.",
    price: "Desde S/ 189 · cotización el mismo día",
    forWho: "Promotores y directores de colegios privados",
    until: "Hasta el 24 de diciembre",
    whatsapp: "Hola, vi la promo Navidad del personal en la web. Quiero cotizar para mi colegio.",
  },
];
