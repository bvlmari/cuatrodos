"use client";

import { Fragment, useCallback, useRef, useState } from "react";
import a from "./PaginaMarco.module.css";
import v from "./VideosPagina.module.css";
import PaginaMarco from "./PaginaMarco";
import { VIDEOS } from "./videos";

/*
  Página Videos (videos.pdf): se llega picándole al recuadro del video de /video.
  - Compu: una sección por video, cada una del alto de la pantalla; el scroll se acomoda
    en cada sección y el header se queda arriba. A la izquierda título (y = 273) y texto
    (y = 546, 604 de ancho, justificado); a la derecha el video de Vimeo (1033.7 de ancho,
    pegado al margen derecho).
  - Celular: uno debajo de otro (título, video y texto), a lo ancho.
  Al final, el talón.
*/

const BANDA_V = 232; // alto del header fijo en celular

// "**negritas**" y saltos de renglón dentro del texto
function Rico({ t }: { t: string }) {
  return (
    <>
      {t.split("\n").map((renglon, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {renglon
            .split("**")
            .map((p, j) =>
              j % 2 ? <b key={j}>{p}</b> : <Fragment key={j}>{p}</Fragment>,
            )}
        </Fragment>
      ))}
    </>
  );
}

const src = (id: string) =>
  `https://player.vimeo.com/video/${id}?title=0&byline=0&portrait=0&dnt=1&color=213550`;

export default function VideosPagina() {
  // en celular el alto depende del texto: se mide (al aparecer la lista y si cambia)
  const [altoLista, setAltoLista] = useState(0);
  const ro = useRef<ResizeObserver | null>(null);
  const listaRef = useCallback((el: HTMLDivElement | null) => {
    ro.current?.disconnect();
    ro.current = null;
    if (!el) return;
    ro.current = new ResizeObserver(() => setAltoLista(el.offsetHeight));
    ro.current.observe(el);
  }, []);

  return (
    <PaginaMarco
      actual={1}
      headerFijo
      snap
      largo={({ vertical, alto }) =>
        vertical ? BANDA_V + altoLista + 120 : alto * VIDEOS.length
      }
    >
      {({ vertical, dxc, dxr, alto, idioma }) =>
        vertical ? (
          <div
            ref={listaRef}
            className={v.lista}
            style={{ left: 36 + dxc, top: BANDA_V }}
          >
            {VIDEOS.map((vid) => {
              const tx = vid[idioma];
              return (
                <section key={vid.vimeo} className={v.seccionV}>
                  <h2 className={`${v.titulo} ${vid.poppins ? v.poppins : ""}`}>
                    {tx.titulo.map((r) => (
                      <span key={r.t} className={r.bold ? v.bold : ""}>
                        {r.t}
                      </span>
                    ))}
                  </h2>
                  <div
                    className={v.video}
                    style={{ width: 1008, height: 1008 / vid.prop }}
                  >
                    <iframe
                      src={src(vid.vimeo)}
                      title={tx.titulo.map((r) => r.t).join(" ")}
                      allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                  <div className={v.texto}>
                    {tx.texto.map((p) => (
                      <p key={p}>
                        <Rico t={p} />
                      </p>
                    ))}
                    {tx.etiquetas && (
                      <p className={v.etiquetas}>
                        {tx.etiquetas.map((e) => (
                          <span key={e}>• {e}</span>
                        ))}
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          VIDEOS.map((vid, i) => {
            const tx = vid[idioma];
            const T = i * alto;
            return (
              <section
                key={vid.vimeo}
                className={v.seccion}
                style={{ top: T, height: alto }}
              >
                <h2
                  className={`${v.titulo} ${vid.poppins ? v.poppins : ""}`}
                  style={{ left: 36, top: 273 }}
                >
                  {tx.titulo.map((r) => (
                    <span key={r.t} className={r.bold ? v.bold : ""}>
                      {r.t}
                    </span>
                  ))}
                </h2>
                <div
                  className={`${a.texto} ${v.texto}`}
                  style={{ left: 36, top: 546, width: 604 }}
                >
                  {tx.texto.map((p) => (
                    <p key={p}>
                      <Rico t={p} />
                    </p>
                  ))}
                  {tx.etiquetas && (
                    <p className={v.etiquetas}>
                      {tx.etiquetas.map((e) => (
                        <span key={e}>• {e}</span>
                      ))}
                    </p>
                  )}
                </div>
                <div
                  className={v.video}
                  style={{
                    left: 850.3 + dxr,
                    top: 273,
                    width: 1033.7,
                    height: 1033.7 / vid.prop,
                  }}
                >
                  <iframe
                    src={src(vid.vimeo)}
                    title={tx.titulo.map((r) => r.t).join(" ")}
                    allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </section>
            );
          })
        )
      }
    </PaginaMarco>
  );
}
