export const primary =
  "flex min-h-[50px] w-full items-center justify-center rounded-[14px] bg-brand-coral px-4 text-center font-semibold text-white disabled:opacity-60";
export const teal =
  "flex min-h-[50px] w-full items-center justify-center rounded-[14px] bg-brand-teal px-4 text-center font-semibold text-white disabled:opacity-60";
export const soft =
  "flex min-h-[50px] w-full items-center justify-center rounded-[14px] bg-brand-teal-light px-4 text-center font-semibold text-brand-teal disabled:opacity-60";
export const link = "min-h-[44px] text-sm font-semibold text-brand-teal underline underline-offset-2 disabled:opacity-60";
export const input =
  "mt-1.5 block min-h-[46px] w-full rounded-xl border border-[#b9c8c5] bg-white px-3 py-2 text-base font-normal";
export const label = "block text-sm font-medium";

export const soles = (n: number) => `S/\u00a0${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")}`;

const inLima = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", ...options }).format(new Date(iso));

export const hour = (iso: string) => inLima(iso, { hour: "numeric", minute: "2-digit", hour12: true });
export const dayKey = (iso: string | number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date(iso));

export function dayLabel(iso: string, now: number) {
  if (dayKey(iso) === dayKey(now)) return "Hoy";
  if (dayKey(iso) === dayKey(now + 86_400_000)) return "Mañana";
  return inLima(iso, { weekday: "short", day: "numeric", month: "short" });
}

export const phoneDigits = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 9 ? `51${digits}` : digits;
};

export const mapsUrl = (o: { address: string; zone: string; coords?: { lat: number; lng: number } }) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    o.coords ? `${o.coords.lat},${o.coords.lng}` : `${o.address}, ${o.zone}, Cusco`
  )}`;

/** Achica la foto en el celular para que suba rápido con datos móviles. */
export async function shrinkPhoto(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    return blob ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export async function send(url: string, init: RequestInit): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  try {
    const res = await fetch(url, init);
    return { ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) };
  } catch {
    return { ok: false, status: 0, data: { error: "Sin conexión. Revisa tu internet e intenta otra vez." } };
  }
}

export const sendJson = (url: string, method: string, body?: unknown) =>
  send(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
