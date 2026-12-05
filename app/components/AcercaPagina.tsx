"use client";

import { useEffect, useState } from "react";
import a from "./PaginaMarco.module.css";
import PaginaMarco from "./PaginaMarco";

/*
  Página Acerca (horizontal.pdf / vertical.pdf, pág. 2 y 4).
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
    p2: "Resaltamos intención, procesos y narrativas en la Arquitectura.",
  },
  en: {
    p1: "is a photography and video project focused on architecture, directed by Rodolfo López Castillo and based in Baja California.",
    p2: "We highlight intention, processes and narratives in Architecture.",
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
              foto: { left: 545 + dxc, top: alto - 36 - 499, size: 499 },
              titulo: { left: 36 + dxc, top: 581 },
              texto: { left: 36 + dxc, top: 644, width: 952, size: 45 },
            }
          : {
              foto: { left: 1390 + dxr, top: 544.9, size: 499 },
              titulo: { left: 36, top: 505.8 },
              texto: { left: 36, top: 546, width: 604, size: 28 },
            };
        return (
          <>
            <h1
              className={a.titulo}
              style={{ ...pos.titulo, fontSize: vertical ? 45 : 28 }}
            >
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
