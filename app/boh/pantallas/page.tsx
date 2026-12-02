"use client";

import { useEffect, useRef, useState } from "react";

/*
  BOH · Vista en pantallas: la página inicial (/boh/landing) dentro de "pantallas" de distintos
  tamaños, para ver dónde salen las barras negras (arriba/abajo o a los lados) sin cambiar de equipo.
*/
const PANTALLAS = [
  { id: "16x9", nombre: "Compu 16:9 (pantalla completa)", w: 1920, h: 1080 },
  { id: "16x10", nombre: "Compu 16:10 (MacBook)", w: 1440, h: 900 },
  { id: "3x2", nombre: "Laptop 3:2", w: 1500, h: 1000 },
  { id: "4x3", nombre: "iPad horizontal 4:3", w: 1180, h: 820 },
  { id: "21x9", nombre: "Monitor ultra ancho 21:9", w: 2560, h: 1080 },
  { id: "navegador", nombre: "Navegador sin pantalla completa", w: 1852, h: 872 },
  { id: "9x16", nombre: "Celular 9:16", w: 1080, h: 1920 },
  { id: "iphone", nombre: "iPhone", w: 390, h: 844 },
  { id: "ipad", nombre: "iPad vertical", w: 820, h: 1180 },
] as const;

const font = { fontFamily: '"Alte Haas Grotesk", sans-serif', letterSpacing: "-0.04em" } as const;

export default function Pantallas() {
  const [id, setId] = useState<string>("16x10");
  const [vuelta, setVuelta] = useState(0); // para repetir la animación de entrada
  const [escala, setEscala] = useState(0.5);
  const areaRef = useRef<HTMLDivElement>(null);
  const p = PANTALLAS.find((x) => x.id === id)!;

  // la "pantalla" se escala para caber en el espacio disponible
  useEffect(() => {
    const area = areaRef.current!;
    const medir = () =>
      setEscala(Math.min(1, (area.clientWidth - 32) / p.w, (area.clientHeight - 32) / p.h));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(area);
    return () => ro.disconnect();
  }, [p.w, p.h]);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col"
      style={{ background: "var(--cd-crema)", color: "var(--cd-marino)", ...font }}
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 pt-5 pb-3">
        <span className="text-lg font-bold">Vista en pantallas</span>
        {PANTALLAS.map((x) => (
          <button
            key={x.id}
            onClick={() => setId(x.id)}
            className="text-sm transition-opacity hover:opacity-75"
            style={{
              fontWeight: x.id === id ? 700 : 400,
              textDecoration: x.id === id ? "underline" : "none",
              textUnderlineOffset: 4,
            }}
          >
            {x.nombre}
          </button>
        ))}
        <span className="ml-auto flex gap-4 text-sm">
          <button className="hover:opacity-75" onClick={() => setVuelta((v) => v + 1)}>
            Repetir entrada
          </button>
          <a className="hover:opacity-75" href="/boh/landing" target="_blank" rel="noreferrer">
            Abrir en pestaña nueva
          </a>
        </span>
      </div>
      <p className="px-6 pb-2 text-xs" style={{ color: "var(--cd-gris)" }}>
        {p.w} × {p.h} px · se muestra al {Math.round(escala * 100)}%
      </p>
      <div ref={areaRef} className="relative flex-1 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: p.w,
            height: p.h,
            transform: `translate(-50%, -50%) scale(${escala})`,
            outline: "2px solid var(--cd-gris)",
          }}
        >
          <iframe
            key={`${id}-${vuelta}`}
            src="/boh/landing"
            title={`Página inicial en ${p.nombre}`}
            width={p.w}
            height={p.h}
            style={{ border: 0, display: "block" }}
          />
        </div>
      </div>
    </div>
  );
}
