/**
 * Cuántas flores lleva cada producto (darcy, 28 dic). Copia de
 * /mnt/project-files/finanzas/descripciones-con-cantidades.json, actualizado 2026-12-28.
 * Solo productos con todo confirmado (igual que el 944); los demás conservan su texto. Se regenera con
 * /mnt/project-files/web/cantidades/generar.py. No editar a mano.
 */
export const CANTIDADES_VERSION = "2026-12-28";
export const CANTIDADES: Record<string, { resumen: string; descripcion: string }> = {
  "ramo-girasol-rosas-rojas": {
    "resumen": "1 girasol, 5 rosas rojas y 3 astromelias",
    "descripcion": "Ramo con 1 girasol al centro, 5 rosas rojas en conos y 3 astromelias, con hojas de té y papel coreano."
  },
  "ramo-sol-y-oro": {
    "resumen": "1 girasol, 5 rosas amarillas y 3 astromelias",
    "descripcion": "Ramo con 1 girasol al centro, 5 rosas amarillas en conos y 3 astromelias, con hojas de té y papel coreano."
  },
  "ramo-cielo-azul": {
    "resumen": "1 girasol, 5 rosas azules y 3 astromelias",
    "descripcion": "Ramo con 1 girasol al centro, 5 rosas azules en conos y 3 astromelias, con hojas de té y papel coreano."
  },
  "ramo-lila-girasol": {
    "resumen": "1 girasol, 5 rosas rosadas y 3 astromelias",
    "descripcion": "Ramo con 1 girasol al centro, 5 rosas rosadas en conos lila y 3 astromelias, con hojas de té y papel coreano."
  },
  "ramo-girasoles-rosas-rojas-premium": {
    "resumen": "3 girasoles, 5 rosas rojas y 3 astromelias",
    "descripcion": "Ramo de 3 girasoles y 5 rosas rojas con 3 astromelias, en envoltura roja con lazo."
  },
  "ramo-20-rosas-rojas": {
    "resumen": "20 rosas rojas con gypsophila",
    "descripcion": "20 rosas rojas naturales y frescas con gypsophila, envoltura roja con borde dorado y dedicatoria impresa."
  },
  "ramo-rojo-gran-gala": {
    "resumen": "10 rosas rojas, 3 girasoles y 3 astromelias",
    "descripcion": "Ramo de 10 rosas rojas en conos con una fila de 3 girasoles y 3 astromelias, en envoltura roja."
  },
  "ramo-sol-de-cusco": {
    "resumen": "20 girasoles con gypsophila",
    "descripcion": "20 girasoles frescos con gypsophila, en papel premium y lazo."
  },
  "caja-7-girasoles-osito-graduado": {
    "resumen": "7 girasoles y osito graduado en caja",
    "descripcion": "Caja negra con 7 girasoles frescos y osito graduado de peluche."
  },
  "ramo-20-rosas-chocolate-peluche": {
    "resumen": "20 rosas rojas, chocolate y peluche",
    "descripcion": "20 rosas rojas naturales con gypsophila, chocolate y peluche con corazón «Te Amo», en papel coreano con cinta."
  },
  "ramo-premium-50-rosas-corona": {
    "resumen": "50 rosas con corona y 2 mariposas",
    "descripcion": "50 rosas naturales en dos tonos (rosa palo y blanco) con corona de princesa dorada, 2 mariposas, cinta con escarcha y gypsophila."
  }
};
