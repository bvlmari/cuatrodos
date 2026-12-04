"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Talon, { TALON_H } from "./Talon";
import { LS_IDIOMA, VERTICAL, leer, type Idioma } from "./landing/comun";

/*
  Sección Video: al entrar solo se ve el video (a toda la pantalla, en loop, sin controles).
  El video ya trae el recuadro 4:1 crema al centro; encima va un link invisible del mismo tamaño:
  al picarle regresa a la página principal (fotografía).
  Abajo del video, con scroll, aparece el talón.
*/

// el video mide 1440 x 1080 y el recuadro está en (628, 552), 200 x 50
const VIDEO = { w: 1440, h: 1080 };
const RECUADRO = { x: 628, y: 552, w: 200, h: 50 };

export default function VideoPagina() {
  const [caja, setCaja] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  // talón: mismas medidas que el resto del sitio (compu 1920 / celular 1080 de ancho)
  const [talon, setTalon] = useState<{
    k: number;
    w: number;
    vertical: boolean;
  } | null>(null);
  const [idioma, setIdioma] = useState<Idioma>("es");

  // el video llena la pantalla (object-fit: cover); se calcula dónde quedó el recuadro
  useEffect(() => {
    const medir = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const k = Math.max(vw / VIDEO.w, vh / VIDEO.h);
      const dx = (vw - VIDEO.w * k) / 2;
      const dy = (vh - VIDEO.h * k) / 2;
      setCaja({
        left: dx + RECUADRO.x * k,
        top: dy + RECUADRO.y * k,
        width: RECUADRO.w * k,
        height: RECUADRO.h * k,
      });
      const vertical = window.matchMedia(VERTICAL).matches;
      const kt = vertical
        ? Math.min(vw / 1080, vh / 1920)
        : Math.min(vh / 1080, vw / 1440);
      setTalon({ k: kt, w: vw / kt, vertical });
    };
    const id = requestAnimationFrame(() => {
      medir();
      const i = leer(LS_IDIOMA);
      setIdioma(
        i === "en" || i === "es"
          ? i
          : navigator.language.toLowerCase().startsWith("es")
            ? "es"
            : "en",
      );
    });
    window.addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", medir);
    };
  }, []);

  const talonH = talon ? (talon.vertical ? TALON_H.celular : TALON_H.compu) : 0;
  return (
    <main
      className="fixed inset-0 overflow-y-auto overflow-x-hidden"
      style={{ background: "#000" }}
    >
      {/* el video ocupa toda la pantalla */}
      <section className="relative h-[100dvh] w-full overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full"
          style={{ objectFit: "cover" }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/media/video/cuatrodos-video.jpg"
          aria-label="cuatrodos · video"
        >
          {/* en celular, una versión más ligera */}
          <source
            src="/media/video/cuatrodos-video-cel.mp4"
            type="video/mp4"
            media="(max-width: 900px)"
          />
          <source src="/media/video/cuatrodos-video.mp4" type="video/mp4" />
        </video>
        {caja && (
          <Link
            href="/"
            aria-label="cuatrodos · regresar a fotografía"
            title="Regresar a fotografía"
            className="absolute block transition-colors duration-200 hover:bg-[rgba(33,53,80,0.25)]"
            style={caja}
          />
        )}
      </section>
      {/* talón */}
      {talon && (
        <div
          className="relative overflow-hidden"
          style={{ height: talonH * talon.k }}
        >
          <div
            className="absolute left-0 top-0"
            style={{
              width: talon.w,
              height: talonH,
              transform: `scale(${talon.k})`,
              transformOrigin: "0 0",
            }}
          >
            <Talon
              vertical={talon.vertical}
              ancho={talon.w}
              top={0}
              idioma={idioma}
            />
          </div>
        </div>
      )}
    </main>
  );
}
