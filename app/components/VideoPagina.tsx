"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/*
  Sección Video: al entrar solo se ve el video (a toda la pantalla, en loop, sin controles).
  El video ya trae el recuadro 4:1 crema al centro; encima va un link invisible del mismo tamaño:
  al picarle regresa a la página principal (fotografía).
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
    };
    const id = requestAnimationFrame(medir);
    window.addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", medir);
    };
  }, []);

  return (
    <main
      className="fixed inset-0 overflow-hidden"
      style={{ background: "#000" }}
    >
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
    </main>
  );
}
