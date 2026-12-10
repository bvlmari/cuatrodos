import { NextRequest, NextResponse } from "next/server";
import { leerLocal } from "../../../catalogo/servidor";

// Solo para probar en la compu (CD_ALMACEN_LOCAL=1): sirve las fotos de .almacen/
export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ ruta: string[] }> },
) {
  const { ruta } = await params;
  const datos = await leerLocal(ruta.join("/"));
  if (!datos) return new NextResponse("No existe", { status: 404 });
  const ext = ruta[ruta.length - 1].split(".").pop()?.toLowerCase();
  const tipo =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return new NextResponse(new Uint8Array(datos), {
    headers: { "Content-Type": tipo },
  });
}
