"use client";

import type { Catalogo, FotoGen } from "../../catalogo/tipos";
import { formatoDe } from "../../catalogo/laminas";

export type Estado = { catalogo: Catalogo; almacen: "blob" | "local" | null };

export async function cargarCatalogo(): Promise<Estado> {
  const r = await fetch("/api/catalogo", { cache: "no-store" });
  if (!r.ok) throw new Error("No se pudo leer el catálogo");
  return r.json();
}

export async function guardarCatalogo(
  catalogo: Catalogo,
  descartadas: string[] = [],
) {
  const r = await fetch("/api/catalogo", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ catalogo, descartadas }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "No se pudo guardar");
  return j.catalogo as Catalogo;
}

// Achica la foto en el navegador (lado largo máximo 2560, JPG) antes de subirla:
// así sube rápido y la página carga ligera.
const LADO_MAX = 2560;
async function achicar(
  archivo: File,
): Promise<{ blob: Blob; ancho: number; alto: number }> {
  const img = await createImageBitmap(archivo);
  const e = Math.min(1, LADO_MAX / Math.max(img.width, img.height));
  const ancho = Math.round(img.width * e);
  const alto = Math.round(img.height * e);
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  lienzo.getContext("2d")!.drawImage(img, 0, 0, ancho, alto);
  img.close();
  for (const q of [0.86, 0.78, 0.7]) {
    const blob = await new Promise<Blob>((ok, mal) =>
      lienzo.toBlob(
        (b) => (b ? ok(b) : mal(new Error("No se pudo convertir"))),
        "image/jpeg",
        q,
      ),
    );
    if (blob.size < 4_000_000 || q === 0.7) return { blob, ancho, alto };
  }
  throw new Error("Foto demasiado grande");
}

export async function subirFoto(
  archivo: File,
  carpeta: string,
): Promise<FotoGen> {
  const { blob, ancho, alto } = await achicar(archivo);
  const form = new FormData();
  form.append(
    "foto",
    new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".jpg", {
      type: "image/jpeg",
    }),
  );
  form.append("carpeta", carpeta);
  const r = await fetch("/api/catalogo/foto", { method: "POST", body: form });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "No se pudo subir");
  return { src: j.url, formato: formatoDe(ancho, alto), ancho, alto };
}

export const slugDe = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "proyecto";

// párrafos <-> texto con líneas en blanco entre párrafos
export const aParrafos = (t: string) =>
  t
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
export const deParrafos = (p?: string[]) => (p ?? []).join("\n\n");
