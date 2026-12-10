"use client";

import Link from "next/link";
import type { Ref } from "react";
import s from "./landing/Landing.module.css";
import { CONTACTO, TEXTOS, type Idioma } from "./landing/comun";

/*
  Talón (contacto) de todas las páginas (horizontal.pdf / vertical.pdf, pág. 5).
  - compu: 316 de alto; menú (Fotografía, Video, Registro, Acerca) en 28 a la izquierda;
    a la derecha "Contacto" y los datos, también en 28 pero en un tono más bajo; el menú
    se reparte para empezar y terminar a la misma altura que la columna de la derecha.
  - celular: 345 de alto; menú en 45 a la izquierda y los datos en 45 a la derecha,
    a la misma altura (sin título).
  Se dibuja en unidades del diseño (1920 o 1080 de ancho); quien lo usa lo escala.
*/

export const TALON_H = { compu: 316, celular: 440 };

// a dónde lleva cada opción del menú del talón: Foto, Video, Registro, Acerca
const HREFS = ["/", "/video", "/registro", "/acerca"];

export default function Talon({
  vertical,
  ancho,
  top,
  idioma,
  id = "contacto",
  ref,
  alInicio,
}: {
  vertical: boolean;
  ancho?: number; // en unidades del diseño (si no, el ancho del lienzo: var(--sw))
  top: number;
  idioma: Idioma;
  id?: string;
  ref?: Ref<HTMLDivElement>;
  alInicio?: () => void; // en la página de fotos, "Foto" solo sube al inicio
}) {
  const tx = TEXTOS[idioma];
  // compu: el menú ocupa lo mismo que la columna de la derecha ("Contacto" arriba y el
  // último dato abajo), repartido parejo
  const navTop = vertical
    ? [76, 144, 212, 280]
    : [42, 106.1, 170.3, 234.4];
  const infoTop = vertical ? navTop : [89.2, 137.6, 186, 234.4];
  const grande = vertical ? 40 : 28;
  const chico = vertical ? 36 : grande;
  const datos = [
    {
      href: CONTACTO.instagram.href,
      label: vertical ? CONTACTO.instagram.corto : CONTACTO.instagram.label,
      externo: true,
    },
    { ...CONTACTO.vimeo, externo: true },
    { ...CONTACTO.telefono, externo: true },
    { ...CONTACTO.correo, externo: false },
  ];
  return (
    <div
      ref={ref}
      className={s.foot}
      style={{
        top,
        ...(ancho ? { width: ancho } : {}),
        height: vertical ? TALON_H.celular : TALON_H.compu,
      }}
      id={id}
    >
      {navTop.map((t, i) => (
        <Link
          key={t}
          href={HREFS[i]}
          className={`${s.footNav} ${s.hover}`}
          style={{ top: t, fontSize: grande }}
          onClick={
            i === 0 && alInicio
              ? (e) => {
                  e.preventDefault();
                  alInicio();
                }
              : undefined
          }
        >
          {tx.nav[i]}
        </Link>
      ))}
      {!vertical && (
        <p className={s.footTitle} style={{ top: navTop[0], fontSize: grande }}>
          {tx.contacto}
        </p>
      )}
      {datos.map((d, i) => (
        <a
          key={d.href}
          className={`${s.footInfo} ${s.hover}`}
          style={{ top: infoTop[i], fontSize: chico }}
          href={d.href}
          {...(d.externo ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {d.label}
        </a>
      ))}
    </div>
  );
}
