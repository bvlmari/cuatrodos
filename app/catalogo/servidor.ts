import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { promises as fs } from "fs";
import path from "path";
import { del, get, put } from "@vercel/blob";
import { CATALOGO_INICIAL } from "./inicial";
import { aplicarParches } from "./parches";
import type { Catalogo } from "./tipos";

/*
  Dónde vive el catálogo y las fotos que se suben desde el BOH:
  - En Vercel: Vercel Blob (la variable BLOB_READ_WRITE_TOKEN la pone Vercel sola al
    conectar el almacén "Blob" al proyecto).
  - Para probar en la compu: CD_ALMACEN_LOCAL=1 guarda todo en la carpeta .almacen/.
  Si no hay ninguno de los dos, la página usa el catálogo inicial y el BOH avisa que falta
  conectar el almacén.
*/
const ARCHIVO = "catalogo.json";
const ETIQUETA = "catalogo";
const LOCAL = process.env.CD_ALMACEN_LOCAL === "1";
const DIR_LOCAL = path.join(process.cwd(), ".almacen");

export type Almacen = "blob" | "local" | null;
export const almacen = (): Almacen =>
  process.env.BLOB_READ_WRITE_TOKEN ? "blob" : LOCAL ? "local" : null;

async function leerGuardado(): Promise<Catalogo | null> {
  const a = almacen();
  if (a === "local") {
    try {
      return aplicarParches(
        JSON.parse(await fs.readFile(path.join(DIR_LOCAL, ARCHIVO), "utf8")),
      );
    } catch {
      return null;
    }
  }
  if (a === "blob") {
    const r = await get(ARCHIVO, { access: "public", useCache: false });
    if (!r || r.statusCode !== 200) return null;
    return aplicarParches(JSON.parse(await new Response(r.stream).text()));
  }
  return null;
}

// Lo que ven las páginas. Se guarda en caché hasta que el BOH guarde un cambio.
export const getCatalogo = unstable_cache(
  async (): Promise<Catalogo> => {
    try {
      return (await leerGuardado()) ?? CATALOGO_INICIAL;
    } catch (e) {
      console.error("catálogo: no se pudo leer, uso el inicial", e);
      return CATALOGO_INICIAL;
    }
  },
  [ETIQUETA],
  { tags: [ETIQUETA] },
);

// Para el BOH: siempre lo último (sin caché)
export async function leerCatalogo(): Promise<Catalogo> {
  return (await leerGuardado()) ?? CATALOGO_INICIAL;
}

export async function guardarCatalogo(c: Catalogo) {
  const texto = JSON.stringify(c);
  if (almacen() === "local") {
    await fs.mkdir(DIR_LOCAL, { recursive: true });
    await fs.writeFile(path.join(DIR_LOCAL, ARCHIVO), texto);
  } else {
    await put(ARCHIVO, texto, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
  }
  revalidateTag(ETIQUETA, { expire: 0 }); // las páginas se actualizan en la siguiente visita
}

// Sube una foto y regresa su dirección
export async function subirArchivo(
  carpeta: string,
  nombre: string,
  datos: Blob,
) {
  const limpio = nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-");
  if (almacen() === "local") {
    const rel = `${carpeta}/${Date.now().toString(36)}-${limpio}`;
    const destino = path.join(DIR_LOCAL, rel);
    await fs.mkdir(path.dirname(destino), { recursive: true });
    await fs.writeFile(destino, Buffer.from(await datos.arrayBuffer()));
    return `/api/almacen/${rel}`;
  }
  const r = await put(`${carpeta}/${limpio}`, datos, {
    access: "public",
    addRandomSuffix: true,
    contentType: datos.type || "image/jpeg",
  });
  return r.url;
}

// Borra fotos que ya no usa nadie (solo las que se subieron desde el BOH; las que vienen
// con el código, en /media, se quedan)
export async function borrarArchivos(urls: string[]) {
  if (!urls.length) return;
  if (almacen() === "local") {
    for (const u of urls) {
      if (!u.startsWith("/api/almacen/")) continue;
      const archivo = path.join(DIR_LOCAL, u.slice("/api/almacen/".length));
      if (!archivo.startsWith(DIR_LOCAL + path.sep)) continue;
      await fs.rm(archivo, { force: true });
    }
    return;
  }
  const deBlob = urls.filter((u) =>
    /^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(u),
  );
  if (deBlob.length) await del(deBlob);
}

export async function leerLocal(rel: string) {
  const archivo = path.join(DIR_LOCAL, rel);
  if (!LOCAL || !archivo.startsWith(DIR_LOCAL + path.sep)) return null;
  try {
    return await fs.readFile(archivo);
  } catch {
    return null;
  }
}

// todas las fotos que usa un catálogo
export function fotosDe(c: Catalogo) {
  const s = new Set<string>();
  for (const p of c.proyectos) {
    s.add(p.portada);
    if (p.portada2) s.add(p.portada2);
    p.laminas.flat().forEach((f) => s.add(f.src));
    p.gen?.forEach((l) => l.fotos.forEach((f) => s.add(f.src)));
  }
  return s;
}
