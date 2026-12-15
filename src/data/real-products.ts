// Ramos reales armados en nuestra tienda de Av. Micaela Bastidas 404.
// Fotos y videos grabados por el equipo (mejorados en calidad, sin alterar el ramo).
// Cuando un ramo tenga precio y ficha en /admin, añade `slug` para enlazarlo.
export type RealProduct = {
  id: string;
  name: string;
  occasion: string;
  photo: string;
  video: string;
  slug?: string;
};

export const realProducts: RealProduct[] = [
  { id: "v04", name: "Ramo de Girasoles", occasion: "Cumpleaños y aniversario", photo: "/real/v04.jpg", video: "/videos/real/v04.mp4" },
  { id: "v15", name: "Ramo de Rosas Rojas", occasion: "Amor y aniversario", photo: "/real/v15.jpg", video: "/videos/real/v15.mp4" },
  { id: "v12", name: "Ramo con Pingüino", occasion: "Cumpleaños y amistad", photo: "/real/v12.jpg", video: "/videos/real/v12.mp4" },
  { id: "v03", name: "Ramo Eterno Feliz Cumpleaños", occasion: "Cumpleaños", photo: "/real/v03.jpg", video: "/videos/real/v03.mp4" },
  { id: "v09", name: "Caja de Girasoles de Graduación", occasion: "Graduación", photo: "/real/v09.jpg", video: "/videos/real/v09.mp4" },
  { id: "v10", name: "Ramo de Rosas Rosadas y Blancas", occasion: "Cumpleaños y te quiero", photo: "/real/v10.jpg", video: "/videos/real/v10.mp4" },
  { id: "v14", name: "Ramo Eterno ¿Quieres ser mi novia?", occasion: "Declaración de amor", photo: "/real/v14.jpg", video: "/videos/real/v14.mp4" },
  { id: "v08", name: "Caja de Girasoles", occasion: "Amistad y gracias", photo: "/real/v08.jpg", video: "/videos/real/v08.mp4" },
  { id: "v07", name: "Ramo de Rosas y Margaritas", occasion: "Cumpleaños y Día de la Madre", photo: "/real/v07.jpg", video: "/videos/real/v07.mp4" },
  { id: "v06", name: "Ramo Eterno 20 Rosas", occasion: "Aniversario", photo: "/real/v06.jpg", video: "/videos/real/v06.mp4" },
  { id: "v16", name: "Canasta Feliz Aniversario con Globo", occasion: "Aniversario", photo: "/real/v16.jpg", video: "/videos/real/v16.mp4" },
  { id: "v17", name: "Ramo de Rosas Rojas Clásico", occasion: "Amor", photo: "/real/v17.jpg", video: "/videos/real/v17.mp4" },
  { id: "v13", name: "Ramo Eterno Azul con Autitos", occasion: "Para él", photo: "/real/v13.jpg", video: "/videos/real/v13.mp4" },
  { id: "v11", name: "Ramo Eterno Superhéroe", occasion: "Para él", photo: "/real/v11.jpg", video: "/videos/real/v11.mp4" },
];
