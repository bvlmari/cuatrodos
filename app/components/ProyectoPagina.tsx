"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import p from "./ProyectoPagina.module.css";
import PaginaMarco from "./PaginaMarco";
import { MOSTRAR_NUMEROS, PROYECTOS } from "./proyectos";
import { CIUDAD_DEFAULT, FILTROS, SESIONES } from "./landing/sesiones";
import { TEXTOS, VERTICAL, useMedia } from "./landing/comun";

/*
  Página de un proyecto (OBRA_CONCORD.pdf): las fotos van en "láminas" que se recorren
  de lado, deslizándose (como la referencia de cigue.net): al picarle a la foto pasa a la
  siguiente (en el tercio izquierdo, a la anterior); también con las flechas del teclado,
  la rueda del mouse o deslizando el dedo. Al llegar a la última regresa a la primera.
  A la derecha, fijos: título, "por", categoría, ciudad, año y "Contacto".
  Una sola pantalla, sin talón.
  - Compu: las láminas centradas en el recuadro de x = 0 a 1304, y = 87 hasta abajo.
  - Celular: cada foto por separado, lo más grande que quepa (1008 de ancho), y los datos
    debajo, en 45.
*/

// compu: el recuadro de las fotos va de x = 0 a 1304 (donde empiezan los datos) y de
// y = 87 (abajo del logo) hasta abajo de la pantalla. Cada lámina va centrada en él, pero
// las fotos se recortan a 36 antes de los datos (x = 1268): por ahí entran al deslizarse.
const RECORTE = 1304;
const RECUADRO_TOP = 87;
const V_TOP = 300; // celular: dónde empiezan las fotos

export default function ProyectoPagina({ slug }: { slug: string }) {
  const proyecto = PROYECTOS.find((x) => x.slug === slug)!;
  const ses = SESIONES.find((x) => x.titulo === proyecto.titulo);
  // celular: cada foto es su propia lámina (se ven más grandes); compu: las láminas del PDF
  const esVertical = useMedia(VERTICAL) ?? false;
  const fotosSueltas = proyecto.laminas.flat();
  const n = esVertical ? fotosSueltas.length : proyecto.laminas.length;
  const [paso, setI] = useState(0);
  const i = paso % n; // si cambia de compu a celular, sigue siendo una lámina válida
  const bloqueo = useRef(0);

  const ir = useCallback(
    (d: number) => setI((x) => ((x % n) + d + n) % n),
    [n],
  );

  // flechas del teclado
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") ir(1);
      if (e.key === "ArrowLeft") ir(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [ir]);

  // rueda del mouse / trackpad: una lámina por gesto
  const rueda = (e: React.WheelEvent) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 12) return;
    const ahora = performance.now();
    if (ahora - bloqueo.current < 900) return;
    bloqueo.current = ahora;
    ir(d > 0 ? 1 : -1);
  };

  // dedo
  const toque = useRef<{ x: number; y: number } | null>(null);
  const tocar = (e: React.TouchEvent) => {
    toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const soltar = (e: React.TouchEvent) => {
    const t0 = toque.current;
    toque.current = null;
    if (!t0) return;
    const dx = e.changedTouches[0].clientX - t0.x;
    const dy = e.changedTouches[0].clientY - t0.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) ir(dx < 0 ? 1 : -1);
  };

  // picarle: tercio izquierdo = anterior, el resto = siguiente
  const picar = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    ir(e.clientX - r.left < r.width / 3 ? -1 : 1);
  };

  return (
    <PaginaMarco actual={0} sinTalon>
      {({ vertical, dxc, alto, idioma }) => {
        const tx = TEXTOS[idioma];
        const cat = FILTROS.find((x) => x.id === ses?.categoria);
        const datos = {
          titulo: proyecto.titulo,
          por: ses?.por ? `${tx.por} ${ses.por}` : "",
          categoria: cat ? (idioma === "en" ? cat.en : cat.label) : "",
          ciudad: ses?.ciudad ?? CIUDAD_DEFAULT,
          year: ses?.year ?? "",
        };
        // compu: cada lámina mide RECORTE de ancho; celular: el ancho de la pantalla
        const ancho = vertical ? 1080 + 2 * dxc : RECORTE;
        // celular: caja de 1008 de ancho y lo que sobre de alto (dejando lugar a los datos)
        const cajaV = { w: 1008, h: alto - V_TOP - 380 };
        const area = vertical
          ? { left: 0, top: V_TOP, width: ancho, height: cajaV.h }
          : {
              left: 0,
              top: RECUADRO_TOP,
              width: RECORTE - 36, // las fotos entran y salen a 36 de los datos
              height: alto - RECUADRO_TOP,
            };
        // cada lámina (sus 1 o 2 fotos juntas) centrada en el recuadro
        const centrar = (lam: typeof fotosSueltas, w: number, h: number) => {
          const x0 = Math.min(...lam.map((f) => f.x));
          const y0 = Math.min(...lam.map((f) => f.y));
          const x1 = Math.max(...lam.map((f) => f.x + f.w));
          const y1 = Math.max(...lam.map((f) => f.y + f.h));
          const dx = (w - (x1 - x0)) / 2 - x0;
          const dy = (h - (y1 - y0)) / 2 - y0;
          return lam.map((f) => ({ ...f, x: f.x + dx, y: f.y + dy }));
        };
        const laminas = vertical
          ? fotosSueltas.map((foto) => {
              // la foto completa, lo más grande que quepa en la caja
              const e = Math.min(cajaV.w / foto.w, cajaV.h / foto.h);
              const [c] = centrar(
                [{ ...foto, x: 0, y: 0, w: foto.w * e, h: foto.h * e }],
                cajaV.w,
                cajaV.h,
              );
              return [{ ...c, x: c.x + 36 + dxc }];
            })
          : proyecto.laminas.map((lam) => centrar(lam, RECORTE, area.height));
        return (
          <>
            {/* láminas */}
            <div
              className={p.area}
              style={area}
              onClick={picar}
              onWheel={rueda}
              onTouchStart={tocar}
              onTouchEnd={soltar}
              role="region"
              aria-roledescription="carrusel"
              aria-label={`${proyecto.titulo} · ${i + 1} / ${n}`}
            >
              <div
                className={p.tira}
                style={{ transform: `translateX(${-i * ancho}px)` }}
              >
                {laminas.map((lam, li) => (
                  <div
                    key={li}
                    className={p.lamina}
                    style={{
                      left: li * ancho,
                      width: ancho,
                      height: area.height,
                    }}
                    aria-hidden={li !== i}
                  >
                    {lam.map((foto) => (
                      <Fragment key={foto.src}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={foto.src}
                          alt={`${proyecto.titulo}`}
                          className={p.foto}
                          decoding="async"
                          style={{
                            left: foto.x,
                            top: foto.y,
                            width: foto.w,
                            height: foto.h,
                          }}
                        />
                        {/* número de la foto (para editar), encima y semitransparente */}
                        {MOSTRAR_NUMEROS && (
                          <span
                            className={p.numero}
                            style={{
                              left: foto.x,
                              top: foto.y,
                              width: foto.w,
                              height: foto.h,
                              fontSize: Math.min(foto.w, foto.h) * 0.28,
                            }}
                          >
                            {String(foto.n).padStart(2, "0")}
                          </span>
                        )}
                      </Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* datos de la sesión */}
            {vertical ? (
              <div
                className={p.datos}
                style={{
                  left: 36 + dxc,
                  top: V_TOP + cajaV.h + 50,
                  fontSize: 45,
                }}
              >
                <p className={p.titulo}>
                  {datos.titulo}
                  {datos.por && <span className={p.por}> {datos.por}</span>}
                </p>
                <p className={p.dato}>{datos.categoria}</p>
                <p className={p.dato}>
                  {datos.ciudad} {datos.year}
                </p>
                <p className={p.contador}>
                  {i + 1} / {n}
                </p>
              </div>
            ) : (
              <div
                className={p.datos}
                style={{ left: 1304, top: 279, fontSize: 28 }}
              >
                <p className={p.titulo}>{datos.titulo}</p>
                {datos.por && <p className={p.por}>{datos.por}</p>}
                <p className={p.dato} style={{ marginTop: 421 - 309.9 - 32.6 }}>
                  {datos.categoria}
                </p>
                <p className={p.dato} style={{ marginTop: 2.4 }}>
                  {datos.ciudad}
                </p>
                <p className={p.dato} style={{ marginTop: 2.4 }}>
                  {datos.year}
                </p>
              </div>
            )}
            <Link
              href="/contacto"
              className={p.contacto}
              style={
                vertical
                  ? { left: 36 + dxc, top: alto - 36 - 52.5, fontSize: 45 }
                  : { left: 1304, top: 837, fontSize: 28 }
              }
            >
              {tx.navHeader[4]}
            </Link>
          </>
        );
      }}
    </PaginaMarco>
  );
}
