/*
  Catálogo: TODOS los proyectos (los de la lista de la página inicial y su página de fotos)
  y TODOS los videos de /videos. Se guarda en la nube (Vercel Blob) y se edita desde el BOH.
  Mientras no se haya guardado nada, se usa el catálogo inicial (inicial.ts), que es lo que
  ya estaba hecho a mano.
*/
import type { Categoria } from "../components/landing/sesiones";
import type { Video } from "../components/videos";

export type { Categoria, Video };

// una foto ya acomodada en su lámina (en el diseño de 1920 x 1080; la lámina se centra sola)
export type FotoLamina = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

// cómo la armó el generador (para poder volver a editarla)
export type Formato = "3:4" | "4:3" | "16:9";
export type Tamano = "g" | "m" | "c";
export type TipoLamina = "sola" | "pegadas" | "grande-chica";
export type FotoGen = {
  src: string;
  formato: Formato;
  ancho: number;
  alto: number;
};
export type LaminaGen = { tipo: TipoLamina; tamano: Tamano; fotos: FotoGen[] };

export type ProyectoCat = {
  slug: string; // la dirección: /proyectos/<slug>
  titulo: string;
  nombre?: string; // "Proyecto:" de la ficha, si es distinto del título
  por?: string; // diseñador / cliente ("por ..."); si no hay, solo se muestra el año
  year: string;
  categoria?: Categoria;
  ciudad?: string; // si no se pone, Tijuana, BC
  portada: string; // foto de la lista de la página inicial
  portada2?: string; // segunda foto (la de la derecha); si no hay, se repite la portada
  creditos?: string[]; // "©" de la ficha; si no se pone, Rodolfo López Castillo
  laminas: FotoLamina[][]; // vacío = sin página de proyecto
  gen?: LaminaGen[]; // si se hizo (o se rehízo) con el generador
  texto?: { es: string[]; en: string[] };
};

export type Catalogo = {
  version: string; // cambia en cada guardado (para no pisar cambios de otra pestaña)
  proyectos: ProyectoCat[];
  videos: Video[];
  parches?: string[]; // correcciones del código ya aplicadas (parches.ts)
};
