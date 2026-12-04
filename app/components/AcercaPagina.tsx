"use client";

import { useEffect, useState } from "react";
import a from "./PaginaMarco.module.css";
import PaginaMarco from "./PaginaMarco";

/*
  Página Acerca (acerca_horizontal.pdf).
  Compu: texto a la izquierda y foto cuadrada abajo a la derecha.
  Celular (vertical_acerca_registro.pdf): texto arriba, foto cuadrada abajo a la derecha.
  Las fotos van pasando cada 4.5 s con cross fade, igual que las portadas.
*/

const FOTOS = [
  "/media/acerca/acerca-1.jpg",
  "/media/acerca/acerca-2.jpg",
  "/media/acerca/acerca-3.jpg",
];
const CADA = 4.5; // segundos

const TEXTO = {
  es: {
    p1: "es un proyecto de fotografía y video enfocado en arquitectura dirigido por Rodolfo López Castillo basado en Baja California.",
    p2: "Resaltamos procesos, narrativas e intención en la arquitectura.",
  },
  en: {
    p1: "is a photography and video project focused on architecture, directed by Rodolfo López Castillo and based in Baja California.",
    p2: "We highlight processes, narratives and intention in architecture.",
  },
};

export default function AcercaPagina() {
  const [foto, setFoto] = useState(0);

  // las fotos van pasando
  useEffect(() => {
    FOTOS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    const t = setInterval(
      () => setFoto((f) => (f + 1) % FOTOS.length),
      CADA * 1000,
    );
    return () => clearInterval(t);
  }, []);

  return (
    <PaginaMarco actual={3}>
      {({ vertical, dxc, dxr, alto, idioma }) => {
        const pos = vertical
          ? {
              // celular (vertical_acerca_registro.pdf): texto arriba, foto abajo a la derecha
              foto: { left: 546 + dxc, top: alto - 36 - 498, size: 498 },
              titulo: { left: 36 + dxc, top: 593 },
              texto: { left: 36 + dxc, top: 655.7, width: 604, size: 28 },
            }
          : {
              foto: { left: 1386 + dxr, top: 546, size: 498 },
              titulo: { left: 34, top: 483 },
              texto: { left: 36, top: 546, width: 604, size: 28 },
            };
        return (
          <>
            <h1 className={a.titulo} style={pos.titulo}>
              cuatrodos
            </h1>
            <div
              key={idioma}
              className={a.texto}
              style={{
                left: pos.texto.left,
                top: pos.texto.top,
                width: pos.texto.width,
                fontSize: pos.texto.size,
              }}
            >
              {/* el texto sigue al título grande: arranca con "es…" */}
              <p>{TEXTO[idioma].p1}</p>
              <p>{TEXTO[idioma].p2}</p>
            </div>

            {/* fotos que van pasando (cross fade) */}
            <div
              className={a.fotos}
              style={{
                left: pos.foto.left,
                top: pos.foto.top,
                width: pos.foto.size,
                height: pos.foto.size,
              }}
            >
              {FOTOS.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt={i === 0 ? "Rodolfo López Castillo" : ""}
                  width={1000}
                  height={1000}
                  className={a.foto}
                  style={{ opacity: i === foto ? 1 : 0 }}
                />
              ))}
            </div>
          </>
        );
      }}
    </PaginaMarco>
  );
}
