"use client";

import { useRef, useState, type FormEvent } from "react";
import a from "./PaginaMarco.module.css";
import PaginaMarco from "./PaginaMarco";
import { CONTACTO, TEXTOS } from "./landing/comun";

/*
  Página Contacto (horizontal.pdf / vertical.pdf, pág. 4 y 3): "Trabajemos juntos".
  - Formulario: Nombre, Correo Electrónico, Teléfono, Mensaje y "Enviar".
    Al enviar se abre el correo de quien escribe con todo ya puesto, dirigido a
    rodolfo@cuatrodos.casa (no necesita servidor ni cuentas extra).
  - Al lado (compu) o abajo (celular): los datos de contacto.
*/

export default function ContactoPagina() {
  const [enviado, setEnviado] = useState(false);
  const mensajeRef = useRef<HTMLTextAreaElement>(null);

  // el mensaje crece hacia abajo conforme se escribe (y "Enviar" baja con él)
  const crecer = () => {
    const el = mensajeRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const asunto = `Contacto cuatrodos.casa · ${v("nombre")}`;
    const cuerpo = [
      v("mensaje"),
      "",
      "—",
      v("nombre"),
      v("correo"),
      v("telefono"),
    ]
      .filter((x, i) => i < 3 || x)
      .join("\n");
    window.location.href = `${CONTACTO.correo.href}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    setEnviado(true);
  };

  return (
    <PaginaMarco actual={4}>
      {({ vertical, dxc, dxr, idioma }) => {
        const tx = TEXTOS[idioma];
        const size = vertical ? 45 : 28;
        // tops de cada renglón del formulario (desde el título) y de los datos
        const pos = vertical
          ? {
              izq: 273 + dxc,
              titulo: 581,
              campos: [644, 722.7, 798.7, 874.6],
              enviar: 950.6,
              ancho: 771,
              datosIzq: 273 + dxc,
              firma: [1288, 1342],
              datos: [1400.5, 1479.4, 1554.9, 1631.1],
            }
          : {
              izq: 36,
              titulo: 505.5,
              campos: [546, 590.8, 631.4, 672.6],
              enviar: 713.8,
              ancho: 604,
              datosIzq: 1449 + dxr,
              firma: [506.1],
              datos: [546, 590.8, 631.3, 672.6],
            };
        const alto = vertical ? 52.5 : 32.6; // alto de un renglón
        const campos = [
          { name: "nombre", label: tx.nombre, type: "text", auto: "name" },
          { name: "correo", label: tx.correo, type: "email", auto: "email" },
          { name: "telefono", label: tx.telefono, type: "tel", auto: "tel" },
        ];
        const datos = [
          {
            href: CONTACTO.instagram.href,
            label: vertical
              ? CONTACTO.instagram.corto
              : CONTACTO.instagram.label,
            externo: true,
          },
          { ...CONTACTO.vimeo, externo: true },
          { ...CONTACTO.telefono, externo: true },
          { ...CONTACTO.correo, externo: false },
        ];
        const firma = vertical
          ? ["cuatrodos /", "Rodolfo López Castillo"]
          : ["Rodolfo López Castillo"];
        return (
          <>
            <h1
              className={a.titulo}
              style={{ left: pos.izq, top: pos.titulo, fontSize: size }}
            >
              {tx.trabajemos}
            </h1>

            <form
              key={idioma}
              className={a.form}
              style={{ fontSize: size }}
              onSubmit={enviar}
            >
              {campos.map((c, i) => (
                <input
                  key={c.name}
                  className={a.campo}
                  style={{
                    left: pos.izq,
                    top: pos.campos[i],
                    width: pos.ancho,
                    height: alto,
                  }}
                  name={c.name}
                  type={c.type}
                  autoComplete={c.auto}
                  placeholder={c.label}
                  aria-label={c.label}
                  required={c.name !== "telefono"}
                />
              ))}
              {/* el mensaje y "Enviar" van juntos: si el mensaje crece, "Enviar" baja */}
              <div
                className={a.mensajeBloque}
                style={{ left: pos.izq, top: pos.campos[3], width: pos.ancho }}
              >
                <textarea
                  ref={mensajeRef}
                  className={a.campo}
                  style={{ height: alto }}
                  name="mensaje"
                  rows={1}
                  placeholder={tx.mensaje}
                  aria-label={tx.mensaje}
                  onInput={crecer}
                  required
                />
                <button
                  type="submit"
                  className={a.enviar}
                  style={{ marginTop: pos.enviar - pos.campos[3] - alto }}
                >
                  {enviado
                    ? idioma === "en"
                      ? "Thank you!"
                      : "¡Gracias!"
                    : tx.enviar}
                </button>
              </div>
            </form>

            {/* datos de contacto */}
            {firma.map((f, i) => (
              <p
                key={f}
                className={a.titulo}
                style={{
                  left: pos.datosIzq,
                  top: pos.firma[i],
                  fontSize: size,
                }}
              >
                {f}
              </p>
            ))}
            {datos.map((d, i) => (
              <a
                key={d.href}
                className={a.dato}
                style={{
                  left: pos.datosIzq,
                  top: pos.datos[i],
                  fontSize: size,
                }}
                href={d.href}
                {...(d.externo ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {d.label}
              </a>
            ))}
          </>
        );
      }}
    </PaginaMarco>
  );
}
