/*
  Correcciones hechas en el código DESPUÉS de que el catálogo ya se guardó desde el BOH.
  Cada una se aplica una sola vez (su id queda anotado en el catálogo), así que si luego la
  cambias en el BOH, no se vuelve a aplicar. Si el proyecto ya no existe o ya lo cambiaste
  en el BOH, no hace nada.
  El catálogo inicial (inicial.ts) ya viene con todas aplicadas.
*/
import { TEXTOS_PROYECTO } from "../components/textosProyectos";
import type { Catalogo, FotoLamina, ProyectoCat } from "./tipos";

type Parche = { id: string; aplicar: (c: Catalogo) => void };

const foto = (slug: string, n: number) =>
  `/media/proyectos/${slug}/${String(n).padStart(2, "0")}.jpg`;
const buscar = (c: Catalogo, slug: string) =>
  c.proyectos.find((p) => p.slug === slug && !p.gen); // los rehechos en el generador no se tocan

// texto nuevo, solo si el proyecto no tiene texto
const texto = (slug: string) => (c: Catalogo) => {
  const p = c.proyectos.find((x) => x.slug === slug);
  if (p && !p.texto && TEXTOS_PROYECTO[slug]) p.texto = TEXTOS_PROYECTO[slug];
};

// dos fotos que iban juntas pasan a ir solas (cada una en su lámina)
const sola = (src: string, w: number, h: number): FotoLamina[] =>
  w < h ? [{ src, x: 0, y: 0, w: 637.5, h: 850 }] : [{ src, x: 0, y: 0, w: 1033, h: 774.8 }];
const separar = (p: ProyectoCat, a: string, b: string) => {
  const i = p.laminas.findIndex(
    (l) => l.length === 2 && l.some((f) => f.src === a) && l.some((f) => f.src === b),
  );
  if (i < 0) return;
  p.laminas.splice(i, 1, ...p.laminas[i].map((f) => sola(f.src, f.w, f.h)));
};

export const PARCHES: Parche[] = [
  { id: "2026-12-09-texto-casa-walden", aplicar: texto("casa-walden") },
  { id: "2026-12-09-texto-el-mayab", aplicar: texto("el-mayab") },
  { id: "2026-12-09-texto-francis-calete", aplicar: texto("francis-calete") },
  {
    id: "2026-12-09-canela-separar-01-02",
    aplicar: (c) => {
      const p = buscar(c, "canela-pinta");
      if (p) separar(p, foto("canela-pinta", 1), foto("canela-pinta", 2));
    },
  },
  {
    id: "2026-12-09-xico-separar-03-05",
    aplicar: (c) => {
      const p = buscar(c, "parque-xicotencatl");
      if (p) separar(p, foto("parque-xicotencatl", 3), foto("parque-xicotencatl", 5));
    },
  },
  {
    // separa 07 y 08, y 08 pasa a la derecha de 10 (pegadas)
    id: "2026-12-09-francis-07-08-10",
    aplicar: (c) => {
      const p = buscar(c, "francis-calete");
      if (!p) return;
      const s7 = foto("francis-calete", 7);
      const s8 = foto("francis-calete", 8);
      const s10 = foto("francis-calete", 10);
      separar(p, s7, s8);
      const i8 = p.laminas.findIndex((l) => l.length === 1 && l[0].src === s8);
      const i10 = p.laminas.findIndex((l) => l.length === 1 && l[0].src === s10);
      if (i8 < 0 || i10 < 0) return;
      p.laminas[i10] = [
        { src: s10, x: 0, y: 0, w: 580, h: 773.3 },
        { src: s8, x: 585, y: 0, w: 580, h: 773.3 },
      ];
      p.laminas.splice(i8, 1);
    },
  },
];

export function aplicarParches(c: Catalogo): Catalogo {
  const hechos = new Set(c.parches ?? []);
  const faltan = PARCHES.filter((p) => !hechos.has(p.id));
  if (!faltan.length) return c;
  const copia: Catalogo = structuredClone(c);
  for (const p of faltan) {
    try {
      p.aplicar(copia);
    } catch (e) {
      console.error("parche", p.id, e);
    }
  }
  copia.parches = [...hechos, ...faltan.map((p) => p.id)];
  return copia;
}
