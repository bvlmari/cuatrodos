"use client";

import { useEffect, useState } from "react";
import s from "./EnProceso.module.css";
import { LS_IDIOMA, VERTICAL, leer } from "./comun";

/*
  Portada pública mientras terminamos el sitio: la página inicial de verdad (viva, con las fotos
  pasando) se ve borrosa detrás, menos un recuadro que se queda nítido, como ventanita.
  Abajo: "Seguimos trabajando. ¡Nos vemos pronto!" y el logo 4:1.
  - Compu: mismo sistema de la página (diseño 1920 x 1080 escalado por el alto, centrado).
  - Celular: mismo sistema de la vertical (lienzo 9:16 de 1080 x 1920 con barras).
*/

type Caja = { x: number; y: number; w: number; h: number };
type Medidas = {
  ventana: Caja;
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
    // vertical: lienzo 9:16 centrado (con barras), unidades de 1080 x 1920
    const cw = Math.min(vw, (vh * 9) / 16);
    const k = cw / 1080;
    const ox = (vw - cw) / 2;
    const oy = (vh - cw * (16 / 9)) / 2;
    const lado = 560; // recuadro sobre la foto
    const top = 760;
    return {
      ventana: {
        x: ox + (540 - lado / 2) * k,
        y: oy + top * k,
        w: lado * k,
        h: lado * k,
      },
      texto: { x: ox + 540 * k, y: oy + (top + lado + 60) * k, size: 45 * k },
      logo: {
        x: ox + (540 - 102) * k,
        y: oy + (1920 - 36 - 51) * k,
        w: 204 * k,
        h: 51 * k,
      },
    };
  }
  // compu: diseño 1920 x 1080 escalado por el alto; el recuadro y el texto al centro
  const k = Math.min(vh / 1080, vw / 1440);
  const cx = vw / 2;
  return {
    ventana: { x: cx - 165 * k, y: 374 * k, w: 330 * k, h: 332 * k },
    texto: { x: cx, y: 754 * k, size: 30 * k },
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
  // mientras se mide, todo borroso (sin recuadro)
  const v = m?.ventana ?? { x: 0, y: 0, w: 0, h: 0 };
  const px = (n: number) => `${n}px`;

  return (
    <div className={s.capa} aria-live="polite">
      {/* una sola capa borrosa con el recuadro recortado (así no se ven líneas en las orillas) */}
      <div
        className={s.blur}
        style={{
          inset: -40, // un poco más grande que la pantalla: así las orillas también quedan borrosas
          ...blur,
          ...(m
            ? {
                WebkitMaskImage:
                  "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
                maskImage:
                  "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
                WebkitMaskSize: `100% 100%, ${px(v.w)} ${px(v.h)}`,
                maskSize: `100% 100%, ${px(v.w)} ${px(v.h)}`,
                WebkitMaskPosition: `0 0, ${px(v.x + 40)} ${px(v.y + 40)}`,
                maskPosition: `0 0, ${px(v.x + 40)} ${px(v.y + 40)}`,
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }
            : {}),
        }}
      />
      {m && (
        <>
          <div
            className={s.ventana}
            style={{
              left: px(v.x),
              top: px(v.y),
              width: px(v.w),
              height: px(v.h),
            }}
          />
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
