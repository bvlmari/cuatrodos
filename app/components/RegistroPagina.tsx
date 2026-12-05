"use client";

import a from "./PaginaMarco.module.css";
import PaginaMarco from "./PaginaMarco";

/*
  Página Registro (registro_horizontal.pdf): título y definición, al centro.
  "Registro" no se traduce: en inglés también dice "Registro".
*/

const TEXTO = {
  es: "es un espacio (físico o digital), un documento o un conjunto de datos donde se deja constancia de un hecho, actividad o información para conservarla y consultarla.",
  en: "is a space (physical or digital), a document or a set of data where a fact, an activity or a piece of information is recorded in order to keep it and consult it.",
};

export default function RegistroPagina() {
  return (
    <PaginaMarco actual={2}>
      {({ vertical, dxc, idioma }) => {
        // compu: bloque de 604 de ancho centrado en la pantalla (como la foto y el menú)
        const pos = vertical
          ? {
              // celular (vertical_acerca_registro.pdf): bloque de 604 centrado
              titulo: { left: 243 + dxc, top: 581 },
              texto: { left: 243 + dxc, top: 644, width: 608.5, size: 45 },
            }
          : {
              titulo: { left: 644 + dxc, top: 505.7 },
              texto: { left: 644 + dxc, top: 546, width: 604, size: 28 },
            };
        return (
          <>
            <h1
              className={a.titulo}
              style={{ ...pos.titulo, fontSize: vertical ? 45 : 28 }}
            >
              Registro
            </h1>
            <div
              key={idioma}
              className={a.texto}
              style={{
                left: pos.texto.left,
                top: pos.texto.top,
                width: pos.texto.width,
                fontSize: pos.texto.size,
              }}
            >
              {/* el texto sigue al título grande: arranca con "es…" */}
              <p>{TEXTO[idioma]}</p>
            </div>
          </>
        );
      }}
    </PaginaMarco>
  );
}
