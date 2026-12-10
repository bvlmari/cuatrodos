import type { CSSProperties } from "react";
import s from "./Ficha.module.css";
import type { Idioma } from "./landing/comun";

/*
  Ficha de un proyecto o video (textos_y_nuevo_formato.pdf):
  Proyecto / Cliente / Tipo / Documentación: cuatrodos / © créditos / año.
  Se usa en las páginas de proyecto y en Videos.
*/

export const ETIQUETAS = {
  es: {
    proyecto: "Proyecto:",
    cliente: "Cliente:",
    tipo: "Tipo:",
    documentacion: "Documentación:",
    y: "y",
    volver: "Volver",
  },
  en: {
    proyecto: "Project:",
    cliente: "Client:",
    tipo: "Type:",
    documentacion: "Documentation:",
    y: "and",
    volver: "Back",
  },
};

export const CREDITOS_DEFAULT = ["Rodolfo López Castillo"];

export default function Ficha({
  proyecto,
  cliente,
  tipo,
  creditos = CREDITOS_DEFAULT,
  year,
  idioma,
  className = "",
  style,
}: {
  proyecto: string;
  cliente?: string;
  tipo?: string;
  creditos?: string[];
  year?: string;
  idioma: Idioma;
  className?: string;
  style?: CSSProperties;
}) {
  const fx = ETIQUETAS[idioma];
  const nombres =
    creditos.length > 1
      ? `${creditos.slice(0, -1).join(", ")} ${fx.y} ${creditos[creditos.length - 1]}`
      : creditos[0];
  return (
    <div className={`${s.ficha} ${className}`} style={style}>
      <p>
        <b>{fx.proyecto}</b> {proyecto}
      </p>
      {cliente && (
        <p>
          <b>{fx.cliente}</b> {cliente}
        </p>
      )}
      {tipo && (
        <p>
          <b>{fx.tipo}</b> {tipo}
        </p>
      )}
      <p>
        <b>{fx.documentacion}</b> <b>cuatrodos</b>
      </p>
      <p>
        <span className={s.copy}>©</span> {nombres}
      </p>
      {year && <p>{year}</p>}
    </div>
  );
}
