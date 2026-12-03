"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import s from "./landing/Landing.module.css";
import a from "./PaginaMarco.module.css";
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
  Marco de las páginas sencillas (Acerca, Registro): el mismo header de la página principal
  (logo, menú, Esp/Eng y recuadro de colores) y el mismo sistema de medidas.
  - Compu: diseño de 1920 x 1080 escalado por el alto; lo del centro se queda al centro
    (dxc) y lo de la derecha se va a la orilla (dxr).
  - Celular: 1080 de ancho, header como el de la vertical.
  El contenido de cada página lo pinta `children` con esas medidas.
*/

export type Marco = {
  vertical: boolean;
  dxc: number; // corrimiento de lo del centro (compu)
  dxr: number; // corrimiento de lo de la derecha (compu)
  idioma: Idioma;
};

type Lienzo = { k: number; w: number; h: number; vertical: boolean };

// a dónde lleva cada opción del menú: Fotografía, Video, Registro, Acerca, Contacto
const HREFS = ["/", "/video", "/registro", "/acerca", "/#contacto"];

export default function PaginaMarco({
  actual,
  children,
}: {
  actual: number; // cuál opción del menú es esta página (sale subrayada)
  children: (m: Marco) => ReactNode;
}) {
  const [lienzo, setLienzo] = useState<Lienzo | null>(null);
  const [idioma, setIdioma] = useState<Idioma>("es");
  const [invertido, setInvertido] = useState(false);
  const tx = TEXTOS[idioma];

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
  useEffect(() => {
    document.documentElement.lang = idioma;
  }, [idioma]);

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
  const dxc = (W - 1920) / 2;
  const dxr = W - 1920;

  const pos = v
    ? {
        nav: { left: 36, top: 138.7, width: 1008 },
        esp: { left: 832, top: 41, fontSize: 40 },
        cuadro: { left: 1000, top: 42, width: 44, height: 44 },
      }
    : {
        nav: { left: 601.9 + dxc, top: 45.5, width: 716.2 },
        esp: { left: 1742.6 + dxr, top: 45.5 },
        cuadro: { left: 1852 + dxr, top: 45.1 },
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
                  href={HREFS[i]}
                  className={s.hover}
                  // la página en la que estás sale subrayada (en línea: el CSS de .hover lo quitaba)
                  style={
                    i === actual
                      ? {
                          textDecoration: "underline",
                          textUnderlineOffset: v ? 8 : 6,
                          textDecorationThickness: v ? 2.5 : 1.5,
                        }
                      : undefined
                  }
                  aria-current={i === actual ? "page" : undefined}
                >
                  {v ? tx.nav[i] : label}
                </Link>
              </span>
            ))}
          </nav>

          {/* Esp/Eng y el recuadro de colores */}
          <p
            className={`${s.text} ${s.s28}`}
            style={{ ...pos.esp, opacity: 1 }}
          >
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

          {children({ vertical: v, dxc, dxr, idioma })}
        </div>
      )}
    </div>
  );
}
