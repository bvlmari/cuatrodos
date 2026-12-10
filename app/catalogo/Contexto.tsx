"use client";

import { createContext, useContext, useMemo } from "react";
import type { Sesion } from "../components/landing/sesiones";
import { CATALOGO_INICIAL } from "./inicial";
import type { Catalogo, ProyectoCat } from "./tipos";

// El catálogo llega del servidor (LandingResponsive) y lo leen la lista de la página inicial
const Ctx = createContext<Catalogo>(CATALOGO_INICIAL);

export function CatalogoProvider({
  catalogo,
  children,
}: {
  catalogo: Catalogo;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={catalogo}>{children}</Ctx.Provider>;
}

export const sesionDe = (p: ProyectoCat): Sesion => ({
  titulo: p.titulo,
  por: p.por,
  year: p.year,
  portada: p.portada,
  portada2: p.portada2,
  categoria: p.categoria,
  ciudad: p.ciudad,
  pagina: p.laminas.length ? p.slug : undefined,
});

// las sesiones de la lista de la página inicial, en el orden del catálogo
export function useSesiones(): Sesion[] {
  const c = useContext(Ctx);
  return useMemo(() => c.proyectos.map(sesionDe), [c]);
}
