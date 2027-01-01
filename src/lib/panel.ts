import type { TallerRole } from "@/lib/taller-auth";

/** La barra única del panel privado. Yuliana solo ve pedidos y tarjetas. */
const PESTANAS = [
  { href: "/admin", nombre: "Hoy", icono: "☀️", todos: false },
  { href: "/taller", nombre: "Pedidos", icono: "💐", todos: true },
  { href: "/taller/tarjetas", nombre: "Tarjetas", icono: "💌", todos: true },
  { href: "/admin#clientes", nombre: "Clientes", icono: "👥", todos: false },
  { href: "/admin/ideas", nombre: "Ideas", icono: "💡", todos: false },
];

export const pestanas = (role: TallerRole) => PESTANAS.filter((p) => role === "darcy" || p.todos);
