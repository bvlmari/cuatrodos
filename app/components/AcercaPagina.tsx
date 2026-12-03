"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import s from "./landing/Landing.module.css";
import a from "./AcercaPagina.module.css";
import {
  LS_IDIOMA,
  LS_INVERTIDO,
  TEXTOS,
  VERTICAL,
  guardar,
  leer,
  type Idioma,
} from "./landing/comun";

/*
  Página Acerca (acerca_horizontal.pdf).
  Compu: diseño de 1920 x 1080 con el mismo sistema que la página inicial (escalado por el alto;
  lo del centro se queda al centro y lo de las orillas se va a las orillas).
  Celular (propuesta, no hay diseño todavía): 1080 de ancho, foto arriba y texto abajo.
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

type Lienzo = { k: number; w: number; h: number; vertical: boolean };

export default function AcercaPagina() {
  const [lienzo, setLienzo] = useState<Lienzo | null>(null);
  const [idioma, setIdioma] = useState<Idioma>("es");
  const [invertido, setInvertido] = useState(false);
  const [foto, setFoto] = useState(0);
  const tx = TEXTOS[idioma];

  // escala: compu como la página inicial; vertical a 1080 de ancho
  useEffect(() => {
    const medir = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (window.matchMedia(VERTICAL).matches) {
        const k = vw / 1080;
        setLienzo({ k, w: 1080, h: Math.max(1920, vh / k), vertical: true });
      } else {
        const k = Math.min(vh / 1080, vw / 1440);
        setLienzo({ k, w: vw / k, h: vh / k, vertical: false });
      }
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
      setInvertido(leer(LS_INVERTIDO) === "1");
    });
    window.addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", medir);
    };
  }, []);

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

  const cambiarIdioma = (i: Idioma) => {
    setIdioma(i);
    guardar(LS_IDIOMA, i);
  };
  const invertir = () => {
    setInvertido((v) => {
      guardar(LS_INVERTIDO, v ? "0" : "1");
      return !v;
    });
  };

  const v = lienzo?.vertical ?? false;
  const W = lienzo?.w ?? 1920;
  const dxc = (W - 1920) / 2; // corrimiento de lo del centro (compu)
  const dxr = W - 1920; // corrimiento de lo de la derecha (compu)
  const hrefs = ["/", "/video", "#", "/acerca", "/#contacto"];

  // posiciones de cada cosa según el formato
  const pos = v
    ? {
        nav: { left: 36, top: 138.7, width: 1008 },
        esp: { left: 832, top: 41, fontSize: 40 },
        cuadro: { left: 1000, top: 42, width: 44, height: 44 },
        foto: { left: 36, top: 300, size: 1008 },
        titulo: { left: 36, top: 1360 },
        texto: { left: 36, top: 1430, width: 1008, size: 40 },
      }
    : {
        nav: { left: 601.9 + dxc, top: 45.5, width: 716.2 },
        esp: { left: 1742.6 + dxr, top: 45.5 },
        cuadro: { left: 1852 + dxr, top: 45.1 },
        foto: { left: 1386 + dxr, top: 546, size: 498 },
        titulo: { left: 34, top: 483 },
        texto: { left: 36, top: 546, width: 604, size: 28 },
      };

  return (
    <div className={`${s.frame} ${a.frame} ${invertido ? s.invertido : ""}`}>
      {lienzo && (
        <div
          className={`${a.stage} ${s.settled}`}
          style={{
            width: lienzo.w,
            height: lienzo.h,
            transform: `scale(${lienzo.k})`,
          }}
        >
          {/* logo: con el cursor encima pasa a "cuatrodos"; al picarle regresa a la página principal */}
          <Link href="/" className={s.logoLink} aria-label="cuatrodos" />
          <div
            className={s.logo}
            style={{ opacity: 1 }}
            role="img"
            aria-label="cuatrodos"
          />
          <p
            className={`${s.text} ${s.s45} ${s.bold} ${s.logoText}`}
            style={{ opacity: 0 }}
          >
            cuatrodos
          </p>

          {/* menú */}
          <nav
            className={s.nav}
            style={{
              left: pos.nav.left,
              top: pos.nav.top,
              width: pos.nav.width,
              ...(v ? { fontSize: 45, fontWeight: 700 } : {}),
            }}
          >
            {tx.navHeader.map((label, i) => (
              <span key={i} className={a.navItem}>
                <Link
                  href={hrefs[i]}
                  className={`${s.hover} ${i === 3 ? a.actual : ""}`}
                  aria-current={i === 3 ? "page" : undefined}
                >
                  {v ? tx.nav[i] : label}
                </Link>
              </span>
            ))}
          </nav>

          {/* Esp/Eng y el recuadro de colores */}
          <p className={`${s.text} ${s.s28} ${a.visible}`} style={pos.esp}>
            <button
              type="button"
              className={`${s.idioma} ${idioma === "es" ? "" : s.idiomaApagado}`}
              aria-pressed={idioma === "es"}
              lang="es"
              onClick={() => cambiarIdioma("es")}
            >
              Esp
            </button>
            /
            <button
              type="button"
              className={`${s.idioma} ${idioma === "en" ? "" : s.idiomaApagado}`}
              aria-pressed={idioma === "en"}
              lang="en"
              onClick={() => cambiarIdioma("en")}
            >
              Eng
            </button>
          </p>
          <button
            type="button"
            className={s.lang}
            style={{ ...pos.cuadro, opacity: 1 }}
            aria-label={tx.invertir}
            aria-pressed={invertido}
            title={tx.invertir}
            onClick={invertir}
          />

          {/* texto */}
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
            <p>
              <b>cuatrodos</b> {TEXTO[idioma].p1}
            </p>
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
        </div>
      )}
    </div>
  );
}
