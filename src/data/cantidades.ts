/**
 * Cuántas flores lleva cada producto (darcy, 28 dic). Copia de
 * /mnt/project-files/finanzas/descripciones-con-cantidades.json, actualizado 2026-12-28 (agregado Jardín Rosado, hora de Lima).
 * Solo productos con todo confirmado (igual que el 944); los demás conservan su texto. Se regenera con
 * /mnt/project-files/web/cantidades/generar.py. No editar a mano.
 */
export const CANTIDADES_VERSION = "2026-12-28 (agregado Jard\u00edn Rosado, hora de Lima)";
export const CANTIDADES: Record<string, { resumen: string; descripcion: string }> = {
  "ramo-girasol-rosas-rojas": {
    "resumen": "1 girasol, 5 rosas rojas y 3 astromelias",
    "descripcion": "Ramo con 1 girasol al centro, 5 rosas rojas en conos y 3 astromelias, con hojas de té y papel coreano."
  },
  "ramo-sol-y-oro": {
    "resumen": "1 girasol, 5 rosas amarillas y 3 astromelias",
    "descripcion": "Ramo con 1 girasol al centro, 5 rosas amarillas en conos y 3 astromelias, con hojas de té y papel coreano."
  },
  "ramo-rosas-rojas-girasol": {
    "resumen": "8 rosas rojas, 1 girasol y 3 astromelias",
    "descripcion": "Ramo de 8 rosas rojas con 1 girasol y 3 astromelias, en envoltura roja."
  },
  "bolso-floral-primavera": {
    "resumen": "2 girasoles, 2 lirios y 2 rosas rosadas",
    "descripcion": "Bolso lila con asas con 2 girasoles, 2 lirios (uno blanco y uno amarillo), 2 rosas rosadas y flores de relleno."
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
  "ramo-romance-rosa": {
    "resumen": "6 rosas, 1 lirio rosado y gypsophila",
    "descripcion": "Ramo de 5 rosas rojas y 1 rosa rosada con 1 lirio rosado y gypsophila, en envoltura rosada con lazo."
  },
  "ramo-girasoles-fucsia": {
    "resumen": "3 girasoles y 5 rosas fucsia",
    "descripcion": "Ramo de 3 girasoles y 5 rosas fucsia con flores moradas de temporada, en envoltura rosada."
  },
  "ramo-ovejita-tierna": {
    "resumen": "Ovejita de peluche con 6 rosas",
    "descripcion": "Ovejita de peluche suave rodeada de 6 rosas, en envoltura roja y rosada."
  },
  "ramo-graduacion-pinguino-girasol": {
    "resumen": "Pingüino, 1 girasol y 4 rosas amarillas",
    "descripcion": "Pingüino graduado de peluche con 1 girasol, 4 rosas amarillas y astromelias, en envoltura blanca."
  },
  "ramo-rojo-clasico-mini-rosas": {
    "resumen": "13 rosas rojas, mini rosas y gypsophila",
    "descripcion": "Ramo de 13 rosas rojas con 1 tallo de mini rosas y gypsophila, en envoltura roja con lazo."
  },
  "ramo-lavanda": {
    "resumen": "9 rosas, 2 girasoles y 1 lirio rosado",
    "descripcion": "Ramo de 9 rosas en conos (4 blancas y 5 lilas) con 2 girasoles y 1 lirio rosado, en envoltura lila."
  },
  "ramo-dulce-encanto": {
    "resumen": "13 rosas (6 blancas y 7 rosadas)",
    "descripcion": "Ramo de 13 rosas, 6 blancas y 7 rosadas, con gypsophila, en envoltura blanca y dorada."
  },
  "ramo-amor-clasico": {
    "resumen": "15 rosas rojas y 5 claveles rosados",
    "descripcion": "Ramo de 15 rosas rojas frescas con 5 claveles rosados, en envoltura roja."
  },
  "ramo-eterno-graduado-dorado": {
    "resumen": "7 rosas eternas y osito graduado",
    "descripcion": "7 rosas eternas amarillas de satén con osito graduado con toga y birrete. Un recuerdo que no se marchita."
  },
  "box-graduado-snacks-globo": {
    "resumen": "Osito, globo, snacks y 3 flores eternas",
    "descripcion": "Box con globo de graduado, osito graduado, snacks, 2 rosas eternas amarillas y 1 girasol eterno."
  },
  "ramo-graduacion-pinguino-feliz": {
    "resumen": "Pingüino, 3 girasoles y 1 lirio amarillo",
    "descripcion": "Pingüino graduado de peluche con 3 girasoles, 1 lirio amarillo y astromelias, en envoltura amarilla."
  },
  "ramo-fucsia-girasoles-grande": {
    "resumen": "11 rosas fucsia, 3 girasoles y 1 lirio",
    "descripcion": "Ramo grande de 11 rosas fucsia en conos con 3 girasoles y 1 lirio rosado."
  },
  "ramo-eterno-pinguino-rojo": {
    "resumen": "6 rosas eternas rojas y pingüino",
    "descripcion": "6 rosas eternas rojas de satén con pingüino de peluche con gorrito."
  },
  "ramo-20-rosas-rojas": {
    "resumen": "20 rosas rojas con gypsophila",
    "descripcion": "20 rosas rojas naturales y frescas con gypsophila, envoltura roja con borde dorado y dedicatoria impresa."
  },
  "ramo-rojo-gran-gala": {
    "resumen": "10 rosas rojas, 3 girasoles y 3 astromelias",
    "descripcion": "Ramo de 10 rosas rojas en conos con una fila de 3 girasoles y 3 astromelias, en envoltura roja."
  },
  "caja-sol-radiante": {
    "resumen": "7 girasoles en caja con lazo",
    "descripcion": "Caja con 7 girasoles frescos y lazo."
  },
  "ramo-pinguino-enamorado": {
    "resumen": "Pingüino y 10 rosas rojas",
    "descripcion": "Pingüino de peluche (puedes cambiarlo por otro peluche) con 10 rosas rojas, gypsophila y statice, en papel lila con lazo."
  },
  "ramo-pinguino-gorrito-amarillo": {
    "resumen": "Pingüino y 11 rosas rojas",
    "descripcion": "Pingüino de peluche con gorrito amarillo (puedes cambiarlo por otro peluche) con 11 rosas rojas, gypsophila y statice, en papel lila con lazo."
  },
  "canasta-aniversario-globo-dulces": {
    "resumen": "Globo, peluche, dulces y 2 rosas blancas",
    "descripcion": "Canasta con globo burbuja personalizado, peluche, dulces y 2 rosas blancas."
  },
  "canasta-pasion-rosas-lirios": {
    "resumen": "12 rosas rojas, lirio y astromelias",
    "descripcion": "Canasta con asa y gran lazo rojo, con 12 rosas rojas, un lirio y astromelias. Ideal para aniversarios."
  },
  "ramo-graduada-osita-rosa": {
    "resumen": "Osita, 1 girasol y 4 rosas amarillas",
    "descripcion": "Osita graduada de vestido rosa con 1 girasol, 4 rosas amarillas y astromelias rosadas."
  },
  "ramo-sol-de-cusco": {
    "resumen": "20 girasoles con gypsophila",
    "descripcion": "20 girasoles frescos con gypsophila, en papel premium y lazo."
  },
  "caja-7-girasoles-osito-graduado": {
    "resumen": "7 girasoles y osito graduado en caja",
    "descripcion": "Caja negra con 7 girasoles frescos y osito graduado de peluche."
  },
  "ramo-rosas-girasoles-ferrero": {
    "resumen": "12 rosas rojas, 3 girasoles y Ferrero",
    "descripcion": "12 rosas rojas en conos dorados, 3 girasoles y astromelias, con una caja de Ferrero Rocher."
  },
  "ramo-eterno-reina": {
    "resumen": "20 rosas eternas con tiara y mariposas",
    "descripcion": "20 rosas eternas de satín con cinta personalizada, tiara y 3 mariposas."
  },
  "ramo-eterno-azul-campeon": {
    "resumen": "12 rosas eternas azules y 3 autitos",
    "descripcion": "12 rosas eternas azules con 3 autitos de colección y 2 mariposas decorativas."
  },
  "ramo-eterno-quieres-ser-mi-novia": {
    "resumen": "30 rosas eternas con tiara y mariposas",
    "descripcion": "30 rosas eternas de satín con cinta personalizada, tiara y 3 mariposas."
  },
  "ramo-20-rosas-chocolate-peluche": {
    "resumen": "20 rosas rojas, chocolate y peluche",
    "descripcion": "20 rosas rojas naturales con gypsophila, chocolate y peluche con corazón «Te Amo», en papel coreano con cinta."
  },
  "ramo-eterno-heroe": {
    "resumen": "14 rosas eternas y superhéroe",
    "descripcion": "14 rosas eternas rojas y azules con peluche de superhéroe, cinta personalizada y 1 mariposa."
  },
  "ramo-eterno-cumpleanos-rojo": {
    "resumen": "40 rosas eternas con corona y mariposas",
    "descripcion": "40 rosas eternas de satín con cinta personalizada, corona y 2 mariposas."
  },
  "ramo-premium-50-rosas-corona": {
    "resumen": "50 rosas con corona y 2 mariposas",
    "descripcion": "50 rosas naturales en dos tonos (rosa palo y blanco) con corona de princesa dorada, 2 mariposas, cinta con escarcha y gypsophila."
  },
  "ramo-jardin-rosado": {
    "resumen": "6 rosas rosadas, 3 gerberas, claveles y lilas",
    "descripcion": "Ramo de 6 rosas rosadas y 3 gerberas (rosadas y fucsia) con claveles rosados, astromelias, statice y verónica lila, gypsophila y hojas verdes, en papel rosado con borde dorado y lazo fucsia."
  }
};
