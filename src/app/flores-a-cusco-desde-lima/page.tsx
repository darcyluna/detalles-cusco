import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";

export const metadata: Metadata = {
  title: "Enviar flores a Cusco desde Lima o el extranjero",
  description:
    "¿Vives lejos? Envía flores y regalos a Cusco desde Lima, otra ciudad o el extranjero. Pide por WhatsApp y entregamos en 1 hora con tu dedicatoria.",
  alternates: { canonical: "/flores-a-cusco-desde-lima" },
};

export default function RemoteGiftPage() {
  return (
    <LandingPage
      kicker="Regalo a distancia"
      title="Envía flores a Cusco desde Lima o el extranjero"
      intro="Aunque estés lejos, tu mamá, tu pareja o tu amiga en Cusco pueden recibir tu detalle hoy. Tú eliges y escribes la dedicatoria; nosotros lo armamos a mano y lo entregamos."
      stepsTitle="Cómo enviar tu regalo a Cusco"
      steps={[
        { title: "Elige el detalle", text: "Mira el catálogo o pídenos una recomendación por WhatsApp." },
        { title: "Envía la dirección", text: "Dinos dónde entregar en Cusco y te confirmamos el costo de envío." },
        { title: "Paga y escribe tu mensaje", text: "Yape o Plin. Si estás fuera del Perú, escríbenos y te indicamos cómo pagar." },
        { title: "Lo entregamos", text: "Entrega en 1 hora o en la fecha que elijas, con tarjeta dedicatoria." },
      ]}
      pointsTitle="Lo que debes saber"
      points={[
        "Entregamos en toda la ciudad de Cusco con nuestro propio equipo.",
        "La tarjeta dedicatoria va incluida y el envío puede ser anónimo.",
        "Puedes agendar la entrega para una fecha especial, como un cumpleaños.",
        "Si el pedido llega mal, lo reponemos sin costo.",
      ]}
      whatsappMessage="Hola, estoy fuera de Cusco y quiero enviar un regalo. La entrega es en: "
      ctaLabel="Pedir por WhatsApp"
    />
  );
}
