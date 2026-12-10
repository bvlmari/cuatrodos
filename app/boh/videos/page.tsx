"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Marco, { AvisoAlmacen } from "../_lib/Marco";
import s from "../_lib/boh.module.css";
import { cargarCatalogo, guardarCatalogo, type Estado } from "../_lib/cliente";
import { FILTROS } from "../../components/landing/sesiones";
import type { Catalogo } from "../../catalogo/tipos";

// Lista de videos de /videos: ordenar, editar y eliminar
export default function ListaVideos() {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [aviso, setAviso] = useState("");
  const [error, setError] = useState("");
  const [borrando, setBorrando] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    cargarCatalogo().then(setEstado, (e) => setError(String(e.message ?? e)));
  }, []);

  const guardar = async (c: Catalogo, msg: string) => {
    setOcupado(true);
    setError("");
    setAviso("Guardando…");
    try {
      const nuevo = await guardarCatalogo(c);
      setEstado((e) => (e ? { ...e, catalogo: nuevo } : e));
      setAviso(msg);
    } catch (e) {
      setAviso("");
      setError((e as Error).message);
    } finally {
      setOcupado(false);
    }
  };

  if (!estado)
    return (
      <Marco ruta={[{ label: "Videos" }]} titulo="Videos">
        <p className={error ? s.error : s.nota}>{error || "Cargando…"}</p>
      </Marco>
    );
  const { catalogo } = estado;
  const lista = catalogo.videos;
  const sinAlmacen = !estado.almacen;
  const mover = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= lista.length) return;
    const v = [...lista];
    [v[i], v[j]] = [v[j], v[i]];
    guardar({ ...catalogo, videos: v }, "Orden guardado");
  };

  return (
    <Marco
      ruta={[{ label: "Videos" }]}
      titulo="Videos"
      acciones={
        <>
          <span className={`${s.estado} ${error ? s.error : ""}`}>
            {error || aviso}
          </span>
          <Link href="/boh/videos/nuevo" className={s.boton}>
            + Nuevo video
          </Link>
        </>
      }
    >
      {sinAlmacen && <AvisoAlmacen />}
      <section className={s.seccion}>
        <div className={s.seccionTitulo}>
          <h2>Página de videos · {lista.length}</h2>
          <span className={s.nota}>
            El orden de aquí es el orden de la página.
          </span>
        </div>
        {lista.map((v, i) => {
          const tipo = FILTROS.find((f) => f.id === v.ficha.tipo)?.label;
          const titulo = v.es.titulo.map((r) => r.t).join(" ");
          return (
            <div key={v.vimeo} className={s.fila}>
              <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
              <span
                className={s.miniatura}
                style={{ display: "grid", placeItems: "center", fontSize: 20 }}
              >
                ▶
              </span>
              <div>
                <div className={s.filaTitulo}>{v.ficha.proyecto}</div>
                <div className={s.filaSub}>
                  {[
                    titulo,
                    v.ficha.cliente,
                    tipo,
                    v.ficha.year,
                    `Vimeo ${v.vimeo}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              {borrando === v.vimeo ? (
                <div className={s.confirmar}>
                  <span>¿Quitar este video de la página?</span>
                  <button
                    className={s.botonPeligro}
                    disabled={ocupado}
                    onClick={() => {
                      setBorrando(null);
                      guardar(
                        {
                          ...catalogo,
                          videos: lista.filter((x) => x.vimeo !== v.vimeo),
                        },
                        "Video eliminado",
                      );
                    }}
                  >
                    Sí, eliminar
                  </button>
                  <button
                    className={s.botonClaro}
                    onClick={() => setBorrando(null)}
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className={s.filaAcciones}>
                  <button
                    className={s.mini}
                    onClick={() => mover(i, -1)}
                    disabled={ocupado || sinAlmacen || i === 0}
                    title="Subir"
                  >
                    ↑
                  </button>
                  <button
                    className={s.mini}
                    onClick={() => mover(i, 1)}
                    disabled={ocupado || sinAlmacen || i === lista.length - 1}
                    title="Bajar"
                  >
                    ↓
                  </button>
                  <Link
                    href={`/boh/videos/${v.vimeo}`}
                    className={s.botonClaro}
                  >
                    Editar
                  </Link>
                  <button
                    className={s.botonPeligro}
                    onClick={() => setBorrando(v.vimeo)}
                    disabled={ocupado || sinAlmacen}
                  >
                    Eliminar
                  </button>
                </div>
              )}
            </div>
          );
        })}
        <p className={s.nota} style={{ marginTop: 14 }}>
          <Link href="/videos" target="_blank" style={{ color: "inherit" }}>
            Ver la página de videos ↗
          </Link>
        </p>
      </section>
    </Marco>
  );
}
