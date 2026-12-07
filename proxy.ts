import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, isAdminToken } from "./app/utils/auth";

/*
  Sitio en obra: el público solo ve la portada ("Estamos en Obra").
  Todo lo demás (páginas y APIs) es el BOH (Back of House): solo para el admin con sesión iniciada.
*/
const PUBLIC_PATHS = new Set(["/", "/video", "/acerca", "/registro", "/contacto", "/videos", "/entrar", "/api/auth"]);
const PUBLIC_PREFIXES = ["/proyectos/"]; // páginas de cada proyecto

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PATHS.has(pathname) || PUBLIC_PREFIXES.some((p) => pathname.startsWith(p)))
    return NextResponse.next();

  if (isAdminToken(req.cookies.get(AUTH_COOKIE)?.value)) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow"); // que Google no indexe lo privado
    return res;
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/", req.url));
}

export const config = {
  // Deja pasar los archivos estáticos (JS/CSS de Next, fuentes, imágenes, favicon)
  matcher: ["/((?!_next/|fonts/|favicon\\.ico|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|mp4)$).*)"],
};
