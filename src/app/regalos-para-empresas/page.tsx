import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";

export const metadata: Metadata = {
  title: "Regalos para empresas en Cusco",
  description:
    "Flores, cestas y detalles para clientes y colaboradores en Cusco. Pedidos por volumen con entrega propia en 1 hora. Cotiza por WhatsApp.",
  alternates: { canonical: "/regalos-para-empresas" },
};

export default function CorporateGiftsPage() {
  return (
    <LandingPage
      kicker="Regalos corporativos"
      title="Regalos para empresas en Cusco"
      intro="Agradece a tus clientes, saluda a tu equipo o celebra un aniversario con flores y detalles armados a mano. Coordinamos pedidos por volumen y los entregamos con nuestro propio equipo."
      stepsTitle="Así trabajamos con empresas"
      steps={[
        { title: "Cuéntanos la ocasión", text: "Navidad, aniversario, bienvenida o agradecimiento, y cuántos regalos necesitas." },
        { title: "Te proponemos opciones", text: "Te enviamos alternativas por WhatsApp según tu presupuesto." },
        { title: "Personalizamos", text: "Tarjeta dedicatoria con el mensaje de tu empresa en cada regalo." },
        { title: "Entregamos", text: "Con nuestro propio equipo, en la fecha y hora que acordemos." },
      ]}
      pointsTitle="Ideas para regalar"
      points={[
        "Cestas y cajas navideñas para clientes y colaboradores.",
        "Arreglos florales para recepciones, inauguraciones y aniversarios.",
        "Detalles de agradecimiento para clientes especiales.",
        "Ramos y rosas eternas para fechas como el Día de la Mujer o el Día de la Madre.",
      ]}
      whatsappMessage="Hola, quiero cotizar regalos para mi empresa. Ocasión: , cantidad aproximada: "
      ctaLabel="Cotizar por WhatsApp"
    />
  );
}
