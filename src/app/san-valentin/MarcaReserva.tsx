"use client";

import { useEffect } from "react";
import { SV_MARCA } from "@/lib/san-valentin";

/** Deja la marca para que el checkout pida el día 13 o 14 de febrero y una franja. */
export default function MarcaReserva() {
  useEffect(() => {
    try {
      sessionStorage.setItem(SV_MARCA, "1");
    } catch {}
  }, []);
  return null;
}
