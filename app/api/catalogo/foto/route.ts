import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, isAdminToken } from "../../../utils/auth";
import { almacen, subirArchivo } from "../../../catalogo/servidor";

// Sube una foto (el BOH ya la achica en el navegador antes de mandarla)
export async function POST(req: NextRequest) {
  if (!isAdminToken(req.cookies.get(AUTH_COOKIE)?.value))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (!almacen())
    return NextResponse.json(
      { error: "Falta conectar el almacén (Vercel Blob) al proyecto." },
      { status: 503 },
    );
  const form = await req.formData();
  const foto = form.get("foto");
  const carpeta =
    String(form.get("carpeta") ?? "fotos").replace(/[^a-z0-9/-]/g, "") ||
    "fotos";
  if (!(foto instanceof Blob) || !foto.type.startsWith("image/"))
    return NextResponse.json({ error: "No es una imagen" }, { status: 400 });
  const nombre = foto instanceof File ? foto.name : "foto.jpg";
  const url = await subirArchivo(carpeta, nombre, foto);
  return NextResponse.json({ url });
}
