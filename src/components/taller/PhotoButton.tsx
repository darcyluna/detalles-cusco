"use client";

import { useId } from "react";
import { shrinkPhoto } from "./ui";

/** Abre la cámara del celular y entrega la foto ya achicada. */
export default function PhotoButton({
  className,
  disabled,
  onPhoto,
  children,
}: {
  className: string;
  disabled?: boolean;
  onPhoto: (file: File) => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className={`${className} cursor-pointer focus-within:ring-2 focus-within:ring-brand-sun ${disabled ? "opacity-60" : ""}`}>
      {children}
      <input
        id={id}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        disabled={disabled}
        onChange={async (e) => {
          const input = e.currentTarget;
          const file = input.files?.[0];
          if (file) onPhoto(await shrinkPhoto(file));
          input.value = "";
        }}
      />
    </label>
  );
}
