export type Testimonial = {
  image: string;
  caption?: string;
};

/**
 * Fotos reales de clientes recibiendo sus pedidos. Vacío hasta que se
 * agreguen los archivos a public/testimonials/ — la sección se oculta
 * sola mientras este arreglo esté vacío.
 */
export const testimonials: Testimonial[] = [];
