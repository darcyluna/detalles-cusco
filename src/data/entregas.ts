// "Nuestras entregas": videos y fotos REALES de entregas a clientes (pedido de
// darcy, 17 dic 2026). Solo material con autorización de la persona que sale.
// Para sumar una entrega: subir el video a public/videos/entregas/ (o la foto a
// public/entregas/) y agregar una fila aquí. Nunca poner nombre, teléfono ni el
// texto de la tarjeta: la dedicatoria se difumina antes de subir.

export type Entrega = {
  id: string;
  kind: "video" | "foto";
  /** Video: /videos/entregas/<id>.mp4. Foto o póster: /entregas/<id>.jpg */
  title: string;
  caption: string;
  /** La voz del video es generada con IA (se indica en pantalla). */
  aiVoice?: boolean;
};

export const ENTREGAS: Entrega[] = [
  {
    id: "graduacion",
    kind: "video",
    title: "Graduación · 2:00 p. m.",
    caption: "Girasoles, lirios y peluche graduado, a la hora exacta",
    aiVoice: true,
  },
  {
    id: "sorpresa",
    kind: "video",
    title: "Sorpresa en el salón",
    caption: "Ramo, peluche gigante y chocolates, directo a su sitio",
  },
  {
    id: "dos-ramos",
    kind: "video",
    title: "Dos ramos, una visita",
    caption: "Girasoles y rosas rosadas, en la puerta indicada",
  },
  {
    id: "rosas-girasoles",
    kind: "foto",
    title: "Rosas y girasoles",
    caption: "Entregado en la puerta de su casa",
  },
];

/** Video de la portada (con voz en off). */
export const HERO_ENTREGA = ENTREGAS[0];
