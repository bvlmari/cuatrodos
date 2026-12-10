"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import s from "./PortadaFotos.module.css";
import { PORTADA_OPCIONES } from "./portadaOpciones";
import { SS_INTRO } from "./comun";

/*
  Portada de entrada (PORTADA_FOTOS.pdf): retícula de fotos de los proyectos (6 x 4 en
  compu, 3 x 6 en celular) con una franja beige de 5 entre cada una y el rectángulo azul al
  centro. Sale una de 5 opciones al azar. Las fotos aparecen todas juntas en fade in y se
  quedan hasta que le picas al rectángulo: entonces todo se desvanece al beige y aparece
  la página de Fotografía (que ya está lista debajo, sin su animación de entrada).
  Solo sale la primera vez de la visita (la misma marca que usaba la animación de entrada).
*/

// Se corre antes que la página: decide si sale la portada y, si sale, marca la entrada como
// vista para que la página de abajo ya no haga su animación.
// Tiene su propia marca (no la de la animación), así que aunque antes hayas visto la página
// pública ("Seguimos trabajando") en la misma pestaña, al entrar con tu sesión sí sale.
const SS_PORTADA = "cd-portada-vista";
const DECIDIR = `try{var d=document.documentElement;if(sessionStorage.getItem('${SS_PORTADA}')!=='1'){sessionStorage.setItem('${SS_PORTADA}','1');sessionStorage.setItem('${SS_INTRO}','1');d.classList.remove('cd-sin-portada');d.classList.add('cd-portada-activa')}}catch(e){}`;

const useIsoLayout =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function PortadaFotos() {
  const [activa, setActiva] = useState(true); // en el servidor se dibuja (el CSS la esconde)
  const [fotos, setFotos] = useState<string[] | null>(null);
  const [cargadas, setCargadas] = useState(false);
  const [fase, setFase] = useState<"viendo" | "saliendo" | "fuera">("viendo");

  // ¿sale la portada? (al regresar a Fotografía desde otra página, ya no)
  useIsoLayout(() => {
    const d = document.documentElement;
    // si llegaste sin recargar (por ejemplo, del BOH a la página), el script de arriba no
    // corre: se decide aquí
    try {
      if (sessionStorage.getItem(SS_PORTADA) !== "1") {
        sessionStorage.setItem(SS_PORTADA, "1");
        sessionStorage.setItem(SS_INTRO, "1"); // la página de abajo ya no hace su animación
        d.classList.remove("cd-sin-portada");
        d.classList.add("cd-portada-activa");
      }
    } catch {}
    if (!d.classList.contains("cd-portada-activa")) {
      setActiva(false);
      return;
    }
    const op =
      PORTADA_OPCIONES[Math.floor(Math.random() * PORTADA_OPCIONES.length)];
    setFotos(op);
  }, []);

  // las fotos entran todas juntas cuando ya cargaron (o a los 2.5 s, lo que pase primero)
  useEffect(() => {
    if (!fotos) return;
    let vivo = true;
    const listas = fotos.map(
      (src) =>
        new Promise<void>((ok) => {
          const im = new Image();
          im.onload = im.onerror = () => ok();
          im.src = src;
        }),
    );
    const listo = () => vivo && setCargadas(true);
    Promise.all(listas).then(listo);
    const t = setTimeout(listo, 2500);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [fotos]);

  const entrar = () => {
    if (fase !== "viendo") return;
    setFase("saliendo"); // fotos y rectángulo se desvanecen al beige
    setTimeout(() => setFase("fuera"), 650); // y luego el beige deja ver la página
    setTimeout(() => {
      const d = document.documentElement;
      d.classList.remove("cd-portada-activa");
      d.classList.add("cd-sin-portada");
      setActiva(false);
    }, 650 + 950);
  };

  if (!activa) return null;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DECIDIR }} />
      <div
        className={`${s.portada} ${fase === "fuera" ? s.fuera : ""}`}
        role="dialog"
        aria-label="cuatrodos"
      >
        <div
          className={`${s.contenido} ${fase !== "viendo" ? s.desvanecido : ""}`}
        >
          <div className={`${s.reticula} ${cargadas ? s.visible : ""}`}>
            {fotos?.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className={s.foto} data-i={i} />
            ))}
          </div>
          <button
            type="button"
            className={s.rect}
            onClick={entrar}
            aria-label="Entrar a cuatrodos"
          />
        </div>
      </div>
    </>
  );
}
