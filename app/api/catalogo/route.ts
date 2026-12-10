import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, isAdminToken } from "../../utils/auth";
import {
  almacen,
  borrarArchivos,
  fotosDe,
  guardarCatalogo,
  leerCatalogo,
} from "../../catalogo/servidor";
import type { Catalogo } from "../../catalogo/tipos";

/*
  Catálogo del BOH.
  GET: el catálogo actual (sin caché) y si ya hay almacén conectado.
  PUT: guarda el catálogo completo. Si alguien guardó antes (otra pestaña), regresa 409 para
  no pisarlo. Borra las fotos subidas desde el BOH que ya no se usan.
*/
const esAdmin = (req: NextRequest) =>
  isAdminToken(req.cookies.get(AUTH_COOKIE)?.value);

export async function GET(req: NextRequest) {
  if (!esAdmin(req))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  return NextResponse.json({
    catalogo: await leerCatalogo(),
    almacen: almacen(),
  });
}

export async function PUT(req: NextRequest) {
  if (!esAdmin(req))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (!almacen())
    return NextResponse.json(
      { error: "Falta conectar el almacén (Vercel Blob) al proyecto." },
      { status: 503 },
    );
  const { catalogo, descartadas = [] } = (await req.json()) as {
    catalogo: Catalogo;
    descartadas?: string[];
  };
  if (
    !catalogo ||
    !Array.isArray(catalogo.proyectos) ||
    !Array.isArray(catalogo.videos)
  )
    return NextResponse.json({ error: "Catálogo inválido" }, { status: 400 });
  const slugs = catalogo.proyectos.map((p) => p.slug);
  if (
    slugs.some((s) => !/^[a-z0-9-]+$/.test(s)) ||
    new Set(slugs).size !== slugs.length
  )
    return NextResponse.json(
      { error: "Hay direcciones (slug) repetidas o inválidas" },
      { status: 400 },
    );

  const antes = await leerCatalogo();
  if (antes.version !== catalogo.version)
    return NextResponse.json(
      {
        error: "Alguien guardó cambios mientras editabas. Recarga la página.",
        catalogo: antes,
      },
      { status: 409 },
    );

  const nuevo: Catalogo = { ...catalogo, version: new Date().toISOString() };
  await guardarCatalogo(nuevo);

  // fotos que ya nadie usa: las del catálogo anterior y las subidas que se descartaron
  const usadas = fotosDe(nuevo);
  const sobran = [...new Set([...fotosDe(antes), ...descartadas])].filter(
    (u) => !usadas.has(u),
  );
  try {
    await borrarArchivos(sobran);
  } catch (e) {
    console.error("no se pudieron borrar fotos", e);
  }
  return NextResponse.json({ catalogo: nuevo });
}
