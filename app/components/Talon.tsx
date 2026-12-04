"use client";

import Link from "next/link";
import s from "./landing/Landing.module.css";
import { CONTACTO, TEXTOS, type Idioma } from "./landing/comun";

/*
  Talón (contacto) de las páginas sencillas: Acerca, Registro y Video.
  Mismo diseño que el de la página inicial:
  - compu: 273 de alto, menú en 28 a la izquierda, contacto a la derecha;
  - celular: 345 de alto, menú y "Contacto" en 45, datos en 28.
  Se dibuja en unidades del diseño (1920 o 1080 de ancho); quien lo usa lo escala.
*/

export const TALON_H = { compu: 273, celular: 345 };

// a dónde lleva cada opción del menú del talón: Foto, Video, Registro, Acerca
const HREFS = ["/", "/video", "/registro", "/acerca"];

export default function Talon({
  vertical,
  ancho,
  top,
  idioma,
}: {
  vertical: boolean;
  ancho: number; // en unidades del diseño
  top: number;
  idioma: Idioma;
}) {
  const tx = TEXTOS[idioma];
  const navTop = vertical ? [37.5, 110, 179, 248] : [42, 89.2, 137.6, 186];
  const infoTop = vertical ? [97.5, 128.5, 226, 257] : [87, 118, 175, 206];
  const grande = vertical ? 45 : 28;
  const chico = vertical ? 28 : 17.5;
  const datos = [
    { ...CONTACTO.instagram, externo: true },
    { ...CONTACTO.vimeo, externo: true },
    { ...CONTACTO.telefono, externo: true },
    { ...CONTACTO.correo, externo: false },
  ];
  return (
    <div
      className={s.foot}
      style={{
        top,
        width: ancho,
        height: vertical ? TALON_H.celular : TALON_H.compu,
      }}
      id="contacto"
    >
      {navTop.map((t, i) => (
        <Link
          key={t}
          href={HREFS[i]}
          className={`${s.footNav} ${s.hover}`}
          style={{ top: t, fontSize: grande }}
        >
          {tx.nav[i]}
        </Link>
      ))}
      <p className={s.footTitle} style={{ top: navTop[0], fontSize: grande }}>
        {tx.contacto}
      </p>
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
