"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Marco, { AvisoAlmacen } from "../_lib/Marco";
import s from "../_lib/boh.module.css";
import { cargarCatalogo, guardarCatalogo, type Estado } from "../_lib/cliente";
import { FILTROS } from "../../components/landing/sesiones";
import type { Catalogo } from "../../catalogo/tipos";

/*
  Lista de proyectos: el mismo orden que la lista de la página inicial.
  Subir / bajar, editar, ver y eliminar (por completo: de la lista, su página y sus fotos).
*/
export default function ListaProyectos() {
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
      <Marco ruta={[{ label: "Proyectos" }]} titulo="Proyectos">
        <p className={error ? s.error : s.nota}>{error || "Cargando…"}</p>
      </Marco>
    );

  const { catalogo } = estado;
  const lista = catalogo.proyectos;
  const sinAlmacen = !estado.almacen;

  const mover = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= lista.length) return;
    const p = [...lista];
    [p[i], p[j]] = [p[j], p[i]];
    guardar({ ...catalogo, proyectos: p }, "Orden guardado");
  };
  const eliminar = (slug: string) => {
    const p = lista.find((x) => x.slug === slug);
    setBorrando(null);
    guardar(
      { ...catalogo, proyectos: lista.filter((x) => x.slug !== slug) },
      `“${p?.titulo}” eliminado`,
    );
  };

  return (
    <Marco
      ruta={[{ label: "Proyectos" }]}
      titulo="Proyectos"
      acciones={
        <>
          <span className={`${s.estado} ${error ? s.error : ""}`}>
            {error || aviso}
          </span>
          <Link href="/boh/proyectos/nuevo" className={s.boton}>
            + Nuevo proyecto
          </Link>
        </>
      }
    >
      {sinAlmacen && <AvisoAlmacen />}
      <section className={s.seccion}>
        <div className={s.seccionTitulo}>
          <h2>Lista de la página inicial · {lista.length}</h2>
          <span className={s.nota}>
            El orden de aquí es el orden de la página.
          </span>
        </div>
        {lista.map((p, i) => {
          const cat = FILTROS.find((f) => f.id === p.categoria)?.label;
          const fotos = p.laminas.flat().length;
          return (
            <div key={p.slug} className={s.fila}>
              <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.portada}
                alt=""
                className={s.miniatura}
                loading="lazy"
              />
              <div>
                <div className={s.filaTitulo}>{p.titulo}</div>
                <div className={s.filaSub}>
                  {[p.por, cat, p.ciudad, p.year].filter(Boolean).join(" · ")} ·{" "}
                  {fotos
                    ? `${fotos} fotos en ${p.laminas.length} láminas`
                    : "sin página"}
                </div>
              </div>
              {borrando === p.slug ? (
                <div className={s.confirmar}>
                  <span>¿Eliminar por completo? (lista, página y fotos)</span>
                  <button
                    className={s.botonPeligro}
                    onClick={() => eliminar(p.slug)}
                    disabled={ocupado}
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
                    aria-label="Subir"
                    title="Subir"
                  >
                    ↑
                  </button>
                  <button
                    className={s.mini}
                    onClick={() => mover(i, 1)}
                    disabled={ocupado || sinAlmacen || i === lista.length - 1}
                    aria-label="Bajar"
                    title="Bajar"
                  >
                    ↓
                  </button>
                  {fotos > 0 && (
                    <Link
                      href={`/proyectos/${p.slug}`}
                      className={s.mini}
                      target="_blank"
                    >
                      Ver
                    </Link>
                  )}
                  <Link
                    href={`/boh/proyectos/${p.slug}`}
                    className={s.botonClaro}
                  >
                    Editar
                  </Link>
                  <button
                    className={s.botonPeligro}
                    onClick={() => setBorrando(p.slug)}
                    disabled={ocupado || sinAlmacen || lista.length <= 1}
                  >
                    Eliminar
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </Marco>
  );
}
