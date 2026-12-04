import { cookies } from "next/headers";

/**
 * Single shared-password gate for the /admin prototype. This is NOT a
 * real multi-user auth system — it's a placeholder to unblock a working
 * internal panel today. Before giving access to more than one or two
 * trusted people, replace this with real auth (e.g. NextAuth + a users
 * table, or Supabase Auth).
 */
export const ADMIN_COOKIE = "detalles-cusco-admin";

export function isAdminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function checkAdminPassword(password: string) {
  return Boolean(process.env.ADMIN_PASSWORD) && password === process.env.ADMIN_PASSWORD;
}

export async function isAdminAuthenticated() {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === "ok";
}
