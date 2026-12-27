/** Nombre "SofIA" (darcy, 26 dic): una sola palabra, con "IA" en otro color para que se note que es inteligencia artificial. */
export function SofiaName({ iaClassName = "text-brand-coral" }: { iaClassName?: string }) {
  return (
    <span aria-label="SofIA">
      Sof<span className={iaClassName}>IA</span>
    </span>
  );
}
