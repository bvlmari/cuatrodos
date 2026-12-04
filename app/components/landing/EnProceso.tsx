"use client";

import { useEffect, useState } from "react";
import s from "./EnProceso.module.css";
import { LS_IDIOMA, VERTICAL, leer } from "./comun";

/*
  Portada pública mientras terminamos el sitio: la página inicial de verdad (viva, con las fotos
  pasando) se ve borrosa detrás. Al centro: "Seguimos trabajando. ¡Nos vemos pronto!"; abajo el logo 4:1.
  - Compu: mismo sistema de la página (diseño 1920 x 1080 escalado por el alto, centrado).
  - Celular: mismo sistema de la vertical (1080 de ancho, toda la pantalla).
*/

type Caja = { x: number; y: number; w: number; h: number };
type Medidas = {
  texto: { x: number; y: number; size: number };
  logo: Caja;
};

const TEXTO = {
  es: ["Seguimos trabajando.", "¡Nos vemos pronto!"],
  en: ["We're still working on it.", "See you soon!"],
};

function medir(): Medidas {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (window.matchMedia(VERTICAL).matches) {
    // vertical: a lo ancho de la pantalla (sin barras), unidades de 1080
    const k = Math.min(vw / 1080, vh / 1920);
    return {
      texto: { x: vw / 2, y: vh / 2, size: 45 * k },
      logo: {
        x: vw / 2 - 102 * k,
        y: vh - (36 + 51) * k,
        w: 204 * k,
        h: 51 * k,
      },
    };
  }
  // compu: diseño 1920 x 1080 escalado por el alto; el texto al centro de la pantalla
  const k = Math.min(vh / 1080, vw / 1440);
  const cx = vw / 2;
  return {
    texto: { x: cx, y: vh / 2, size: 30 * k },
    logo: { x: cx - 52 * k, y: vh - (36 + 26) * k, w: 104 * k, h: 26 * k },
  };
}

export default function EnProceso() {
  const [m, setM] = useState<Medidas | null>(null);
  const [idioma, setIdioma] = useState<"es" | "en">("es");

  useEffect(() => {
    const f = () => setM(medir());
    const id = requestAnimationFrame(() => {
      f();
      const i = leer(LS_IDIOMA);
      setIdioma(
        i === "en" || i === "es"
          ? i
          : navigator.language.toLowerCase().startsWith("es")
            ? "es"
            : "en",
      );
    });
    window.addEventListener("resize", f);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", f);
    };
  }, []);

  // el blur va en línea: el minificador de CSS dejaba solo la versión -webkit- (Chrome la ignora)
  const blur = {
    backdropFilter: "blur(22px)",
    WebkitBackdropFilter: "blur(22px)",
  };
  const px = (n: number) => `${n}px`;

  return (
    <div className={s.capa} aria-live="polite">
      {/* toda la página borrosa (la capa es un poco más grande que la pantalla para que las orillas también) */}
      <div className={s.blur} style={{ inset: -40, ...blur }} />
      {m && (
        <>
          <p
            className={s.texto}
            style={{
              left: px(m.texto.x),
              top: px(m.texto.y),
              fontSize: px(m.texto.size),
            }}
          >
            {TEXTO[idioma][0]}
            <br />
            {TEXTO[idioma][1]}
          </p>
          <div
            className={s.logo}
            role="img"
            aria-label="cuatrodos"
            style={{
              left: px(m.logo.x),
              top: px(m.logo.y),
              width: px(m.logo.w),
              height: px(m.logo.h),
            }}
          />
        </>
      )}
    </div>
  );
}
