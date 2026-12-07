"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import p from "./ProyectoPagina.module.css";
import PaginaMarco from "./PaginaMarco";
import { PROYECTOS } from "./proyectos";
import { CIUDAD_DEFAULT, FILTROS, SESIONES } from "./landing/sesiones";
import { TEXTOS, VERTICAL, useMedia } from "./landing/comun";

/*
  Página de un proyecto (OBRA_CONCORD.pdf): las fotos van en "láminas" que se recorren
  de lado, deslizándose (como la referencia de cigue.net): al picarle a la foto pasa a la
  siguiente (en el tercio izquierdo, a la anterior); también con las flechas del teclado,
  la rueda del mouse o deslizando el dedo. Al llegar a la última regresa a la primera.
  A la derecha, fijos: título, "por", categoría, ciudad, año y "Contacto".
  Una sola pantalla, sin talón.
  - Compu: las láminas en el área de x = 0 a 1280 del diseño de 1920 x 1080.
  - Celular: cada foto por separado, lo más grande que quepa (1008 de ancho), y los datos
    debajo, en 45.
*/

const RECORTE = 1280; // compu: ancho del área de las fotos (los datos empiezan en 1304)
const ORIGEN = { x: 36, y: 115 }; // esquina del área de las láminas en el PDF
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
              top: ORIGEN.y - 20,
              width: RECORTE,
              height: alto - (ORIGEN.y - 20),
            };
        const laminas = vertical
          ? fotosSueltas.map((foto) => {
              // la foto completa, lo más grande que quepa en la caja, centrada a lo ancho
              const e = Math.min(cajaV.w / foto.w, cajaV.h / foto.h);
              const w = foto.w * e;
              return [
                {
                  ...foto,
                  x: 36 + dxc + (cajaV.w - w) / 2,
                  y: 0,
                  w,
                  h: foto.h * e,
                },
              ];
            })
          : proyecto.laminas.map((lam) =>
              lam.map((foto) => ({ ...foto, y: foto.y + 20 - ORIGEN.y })),
            );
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
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={foto.src}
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
