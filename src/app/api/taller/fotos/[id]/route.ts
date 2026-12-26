import { NextRequest, NextResponse } from "next/server";
import { getTallerRole } from "@/lib/taller-auth";
import { getPhoto } from "@/lib/taller";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getTallerRole())) return new NextResponse(null, { status: 401 });
  const photo = await getPhoto((await params).id);
  if (!photo) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": photo.mime,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
