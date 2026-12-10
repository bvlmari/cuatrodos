/*
  Catálogo inicial: lo que ya estaba hecho a mano (sesiones.ts + proyectos.ts +
  textosProyectos.ts + videos.ts). Es lo que se ve mientras no se guarde nada desde el BOH;
  en cuanto se guarda, manda lo de la nube.
*/
import { LISTA } from "../components/landing/sesiones";
import { PROYECTOS } from "../components/proyectos";
import { TEXTOS_PROYECTO } from "../components/textosProyectos";
import { VIDEOS } from "../components/videos";
import type { Catalogo, ProyectoCat } from "./tipos";
import { PARCHES } from "./parches";

const slugDe = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const CATALOGO_INICIAL: Catalogo = {
  version: "inicial",
  proyectos: LISTA.map((s): ProyectoCat => {
    const p = PROYECTOS.find((x) => x.titulo === s.titulo);
    const slug = p?.slug ?? slugDe(s.titulo);
    return {
      slug,
      titulo: s.titulo,
      ...(p?.nombre ? { nombre: p.nombre } : {}),
      ...(s.por ? { por: s.por } : {}),
      year: s.year,
      ...(s.categoria ? { categoria: s.categoria } : {}),
      ...(s.ciudad ? { ciudad: s.ciudad } : {}),
      portada: s.portada,
      ...(s.portada2 ? { portada2: s.portada2 } : {}),
      ...(p?.creditos ? { creditos: p.creditos } : {}),
      laminas: p
        ? p.laminas.map((l) =>
            l.map(({ src, x, y, w, h }) => ({ src, x, y, w, h })),
          )
        : [],
      ...(TEXTOS_PROYECTO[slug] ? { texto: TEXTOS_PROYECTO[slug] } : {}),
    };
  }),
  videos: VIDEOS,
  parches: PARCHES.map((p) => p.id), // ya vienen aplicados aquí
};
