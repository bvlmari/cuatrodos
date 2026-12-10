"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import s from "./landing/Landing.module.css";
import a from "./PaginaMarco.module.css";
import Talon, { TALON_H } from "./Talon";
import {
  LS_IDIOMA,
  LS_INVERTIDO,
  SUBRAYADO,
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
  - Celular: 1080 de ancho, llena toda la pantalla (sin barras); header como el de la vertical.
  Todas llevan el talón: con scroll hacia abajo aparece.
  El contenido de cada página lo pinta `children` con esas medidas.
*/

export type Marco = {
  vertical: boolean;
  dxc: number; // corrimiento de lo del centro (compu)
  dxr: number; // corrimiento de lo de la derecha (compu)
  alto: number; // alto visible del lienzo (1080 en compu 16:9, 1920 o más en celular)
  idioma: Idioma;
};

type Lienzo = { k: number; w: number; h: number; vertical: boolean };

// a dónde lleva cada opción del menú: Fotografía, Video, Registro, Acerca, Contacto
const HREFS = ["/", "/video", "/registro", "/acerca", "/contacto"];

export default function PaginaMarco({
  actual,
  children,
  largo,
  headerFijo = false,
  snap = false,
  sinTalon = false,
}: {
  actual: number; // cuál opción del menú es esta página (sale subrayada)
  children: (m: Marco) => ReactNode;
  // páginas largas (Videos): alto del contenido en unidades del diseño; si no, una pantalla
  largo?: (m: Marco) => number;
  headerFijo?: boolean; // el header se queda arriba mientras haces scroll
  snap?: boolean; // el scroll se acomoda en cada sección
  sinTalon?: boolean; // páginas de una sola pantalla (proyectos): sin talón ni scroll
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
        // a lo ancho de la pantalla; si sobra alto, la página se alarga (sin barras)
        const k = Math.min(vw / 1080, vh / 1920);
        setLienzo({ k, w: vw / k, h: vh / k, vertical: true });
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
  const base = v ? 1080 : 1920;
  const W = lienzo?.w ?? base;
  const H = lienzo?.h ?? (v ? 1920 : 1080);
  const dxc = (W - base) / 2;
  const dxr = W - base;
  const talonH = sinTalon ? 0 : v ? TALON_H.celular : TALON_H.compu;

  const pos = v
    ? {
        nav: { left: 36 + dxc, top: 138.7, width: 1008 },
        esp: { left: 821 + dxc, top: 36 },
        cuadro: { left: 991.2 + dxc, top: 36, width: 52.8, height: 51 },
      }
    : {
        nav: { left: 601.9 + dxc, top: 45.5, width: 716.2 },
        esp: { left: 1742.6 + dxr, top: 45.1 },
        cuadro: { left: 1852 + dxr, top: 45.1 },
      };

  const header = (
    <>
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
          ...(v ? { fontSize: 45 } : {}),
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
                      ...SUBRAYADO,
                      ...(v
                        ? {
                            textUnderlineOffset: 8,
                            textDecorationThickness: 2.5,
                          }
                        : {}),
                    }
                  : undefined
              }
              aria-current={i === actual ? "page" : undefined}
            >
              {label}
            </Link>
          </span>
        ))}
      </nav>

      {/* Esp/Eng y el recuadro de colores */}
      <p
        className={`${s.text} ${v ? s.s45 : s.s28}`}
        style={{ ...pos.esp, opacity: 1 }}
      >
        <button
          type="button"
          className={`${s.idioma} ${idioma === "es" ? "" : s.idiomaApagado}`}
          aria-pressed={idioma === "es"}
          lang="es"
          onClick={() => cambiarIdioma("es")}
        >
          {v ? "esp" : "Esp"}
        </button>
        /
        <button
          type="button"
          className={`${s.idioma} ${idioma === "en" ? "" : s.idiomaApagado}`}
          aria-pressed={idioma === "en"}
          lang="en"
          onClick={() => cambiarIdioma("en")}
        >
          {v ? "eng" : "Eng"}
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
    </>
  );
  const marco: Marco = { vertical: v, dxc, dxr, alto: H, idioma };
  const L = largo ? largo(marco) : H; // alto del contenido (el talón va abajo)
  // banda del header cuando se queda fija arriba (tapa lo que pasa por debajo)
  const BANDA = v ? 232 : 112;

  return (
    <div
      className={`${s.frame} ${a.frame} ${invertido ? s.invertido : ""}`}
      // en línea: el .frame de la landing (overflow hidden) le ganaba al de aquí
      style={{
        overflowY: sinTalon && !v ? "hidden" : "auto", // proyectos: en celular sí hay scroll
        // en celular el scroll va libre
        ...(snap && lienzo && !v ? { scrollSnapType: "y proximity" } : {}),
      }}
    >
      {lienzo && headerFijo && (
        <div className={a.headerFijo}>
          <div
            className={`${a.stage} ${s.settled}`}
            style={{
              width: lienzo.w,
              height: BANDA,
              transform: `scale(${lienzo.k})`,
              background: "var(--ld-fondo)",
              pointerEvents: "auto",
            }}
          >
            {header}
          </div>
        </div>
      )}
      {lienzo && (
        // el scroll lo da este alto; el lienzo de adentro va escalado
        <div style={{ height: (L + talonH) * lienzo.k }} />
      )}
      {lienzo && (
        <div
          className={`${a.stage} ${s.settled}`}
          style={{
            width: lienzo.w,
            height: L + talonH,
            transform: `scale(${lienzo.k})`,
          }}
        >
          {!headerFijo && header}
          {children(marco)}

          {!sinTalon && (
            <Talon vertical={v} ancho={W} top={L} idioma={idioma} />
          )}
        </div>
      )}
    </div>
  );
}
