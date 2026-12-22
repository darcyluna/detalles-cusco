import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";

export const metadata: Metadata = {
  title: "Enviar flores a Cusco desde Lima, Arequipa o cualquier parte del Perú",
  description:
    "¿Tu persona especial está en Cusco y tú no? Envía flores y regalos desde Lima, Arequipa, cualquier ciudad del Perú o el extranjero. Pide por WhatsApp y lo entregamos en Cusco con tu dedicatoria.",
  alternates: { canonical: "/flores-a-cusco-desde-lima" },
};

export default function RemoteGiftPage() {
  return (
    <LandingPage
      kicker="Regalo a distancia"
      title="¿Tu persona especial está en Cusco? Envíale tu detalle desde donde estés"
      intro="Desde Lima, Arequipa o cualquier parte del Perú: si tu pareja, tu mamá o esa persona especial está en Cusco, puede recibir tu detalle hoy. ¿Se vino a pasar Año Nuevo a Cusco y tú no pudiste venir? Sorpréndela igual. Tú eliges y escribes la dedicatoria; nosotros lo armamos a mano y se lo entregamos con toda confianza."
      stepsTitle="Cómo enviar tu regalo a Cusco"
      steps={[
        { title: "Elige el detalle", text: "Mira el catálogo o pídenos una recomendación por WhatsApp." },
        { title: "Envía la dirección", text: "Dinos dónde entregar en Cusco y te confirmamos el costo de envío." },
        { title: "Paga y escribe tu mensaje", text: "Yape o Plin. Si estás fuera del Perú, escríbenos y te indicamos cómo pagar." },
        { title: "Lo entregamos", text: "Entrega en 1 hora o en la fecha que elijas, con tarjeta dedicatoria." },
      ]}
      pointsTitle="Lo que debes saber"
      points={[
        "Tú pides desde cualquier lugar; la entrega es en la ciudad de Cusco.",
        "Fiestas de fin de año: el 24, 25 y 31 de diciembre la entrega se coordina con anticipación. Pide con tiempo.",
        "La tarjeta dedicatoria va incluida y el envío puede ser anónimo.",
        "Puedes agendar la entrega para una fecha especial, como un cumpleaños.",
      ]}
      whatsappMessage="Hola, estoy fuera de Cusco (escribo desde: ) y quiero enviar un detalle a alguien en Cusco. La entrega es en: "
      ctaLabel="Pedir por WhatsApp"
    />
  );
}
