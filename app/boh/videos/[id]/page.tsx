"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Marco, { AvisoAlmacen } from "../../_lib/Marco";
import s from "../../_lib/boh.module.css";
import {
  aParrafos,
  cargarCatalogo,
  deParrafos,
  guardarCatalogo,
  type Estado,
} from "../../_lib/cliente";
import { FILTROS } from "../../../components/landing/sesiones";
import type { Categoria, Video } from "../../../catalogo/tipos";

/*
  Generador de videos (la plantilla de /videos): link de Vimeo, formato, título y texto en
  español e inglés, etiquetas y la ficha de abajo.
  Título: un renglón por línea; si el renglón va entre **asteriscos**, sale en negritas.
*/
type Datos = {
  vimeo: string;
  prop: "16:9" | "4:3";
  tituloEs: string;
  tituloEn: string;
  textoEs: string;
  textoEn: string;
  etiquetasEs: string;
  etiquetasEn: string;
  proyecto: string;
  cliente: string;
  tipo: Categoria;
  year: string;
};
const VACIO: Datos = {
  vimeo: "",
  prop: "16:9",
  tituloEs: "",
  tituloEn: "",
  textoEs: "",
  textoEn: "",
  etiquetasEs: "",
  etiquetasEn: "",
  proyecto: "",
  cliente: "",
  tipo: "obra",
  year: String(new Date().getFullYear()),
};

// "https://vimeo.com/1252519050" o "1252519050" -> "1252519050"
const idVimeo = (t: string) => t.match(/(\d{6,})/)?.[1] ?? "";
type Renglon = Video["es"]["titulo"][number];
const aRenglones = (t: string): Renglon[] =>
  t
    .split("\n")
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => {
      const m = r.match(/^\*\*(.+)\*\*$/);
      return m ? { t: m[1], bold: true } : { t: r };
    });
const deRenglones = (r: Renglon[]) =>
  r.map((x) => (x.bold ? `**${x.t}**` : x.t)).join("\n");
const aLista = (t: string) =>
  t
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export default function EditorVideo() {
  const { id } = useParams<{ id: string }>();
  const nuevo = id === "nuevo";
  const router = useRouter();
  const [estado, setEstado] = useState<Estado | null>(null);
  const [original, setOriginal] = useState<Video | null>(null);
  const [d, setD] = useState<Datos>(VACIO);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cambios, setCambios] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarCatalogo().then(
      (e) => {
        setEstado(e);
        if (location.search.includes("publicado=1")) {
          setAviso("Publicado ✓");
          history.replaceState(null, "", location.pathname);
        }
        if (nuevo) return;
        const v = e.catalogo.videos.find((x) => x.vimeo === id);
        if (!v) return setError("Ese video no existe (¿lo eliminaron?)");
        setOriginal(v);
        setD({
          vimeo: v.vimeo,
          prop: Math.abs(v.prop - 4 / 3) < 0.01 ? "4:3" : "16:9",
          tituloEs: deRenglones(v.es.titulo),
          tituloEn: deRenglones(v.en.titulo),
          textoEs: deParrafos(v.es.texto),
          textoEn: deParrafos(v.en.texto),
          etiquetasEs: (v.es.etiquetas ?? []).join(", "),
          etiquetasEn: (v.en.etiquetas ?? []).join(", "),
          proyecto: v.ficha.proyecto,
          cliente: v.ficha.cliente ?? "",
          tipo: v.ficha.tipo,
          year: v.ficha.year,
        });
      },
      (e) => setError(String(e.message ?? e)),
    );
  }, [id, nuevo]);

  useEffect(() => {
    if (!cambios) return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [cambios]);

  const campo = <K extends keyof Datos>(k: K, v: Datos[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    setCambios(true);
  };

  const vimeo = idVimeo(d.vimeo);
  const repetido =
    !!estado &&
    estado.catalogo.videos.some(
      (v) => v.vimeo === vimeo && v.vimeo !== original?.vimeo,
    );
  const faltante = !vimeo
    ? "Falta el link de Vimeo"
    : repetido
      ? "Ese video ya está en la página"
      : !d.tituloEs.trim()
        ? "Falta el título"
        : !d.proyecto.trim()
          ? "Falta el proyecto de la ficha"
          : "";

  const armar = (): Video => {
    const es = {
      titulo: aRenglones(d.tituloEs),
      texto: aParrafos(d.textoEs),
      ...(aLista(d.etiquetasEs).length
        ? { etiquetas: aLista(d.etiquetasEs) }
        : {}),
    };
    const enTitulo = aRenglones(d.tituloEn);
    const enTexto = aParrafos(d.textoEn);
    const en = {
      titulo: enTitulo.length ? enTitulo : es.titulo,
      texto: enTexto.length ? enTexto : es.texto,
      ...(aLista(d.etiquetasEn).length
        ? { etiquetas: aLista(d.etiquetasEn) }
        : es.etiquetas
          ? { etiquetas: es.etiquetas }
          : {}),
    };
    return {
      vimeo,
      ficha: {
        proyecto: d.proyecto.trim(),
        ...(d.cliente.trim() ? { cliente: d.cliente.trim() } : {}),
        tipo: d.tipo,
        year: d.year.trim(),
      },
      prop: d.prop === "4:3" ? 4 / 3 : 16 / 9,
      ...(original?.poppins ? { poppins: true } : {}),
      es,
      en,
    };
  };

  const publicar = async () => {
    if (!estado || faltante) return;
    setGuardando(true);
    setError("");
    setAviso("Publicando…");
    try {
      const v = armar();
      const lista = estado.catalogo.videos;
      const videos = nuevo
        ? [v, ...lista]
        : lista.map((x) => (x.vimeo === original?.vimeo ? v : x));
      const c = await guardarCatalogo({ ...estado.catalogo, videos });
      setEstado({ ...estado, catalogo: c });
      setOriginal(v);
      setCambios(false);
      setAviso("Publicado ✓");
      if (nuevo || v.vimeo !== id) router.replace(`/boh/videos/${v.vimeo}?publicado=1`);
    } catch (e) {
      setAviso("");
      setError((e as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const sinAlmacen = estado && !estado.almacen;
  const prop = d.prop === "4:3" ? 4 / 3 : 16 / 9;

  return (
    <Marco
      ruta={[
        { label: "Videos", href: "/boh/videos" },
        { label: nuevo ? "Nuevo" : "Editar" },
      ]}
      titulo={nuevo ? "Nuevo video" : d.proyecto || "Video"}
      acciones={
        <>
          <span className={`${s.estado} ${error ? s.error : ""}`}>
            {error || aviso || (cambios ? "Cambios sin publicar" : "")}
          </span>
          <button
            className={s.boton}
            onClick={publicar}
            disabled={
              !estado ||
              !!faltante ||
              guardando ||
              !!sinAlmacen ||
              (!cambios && !nuevo)
            }
            title={faltante}
          >
            {nuevo ? "Publicar" : "Guardar cambios"}
          </button>
        </>
      }
    >
      {sinAlmacen && <AvisoAlmacen />}
      {!estado ? (
        <p className={error ? s.error : s.nota}>{error || "Cargando…"}</p>
      ) : (
        <>
          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>1 · Video</h2>
              <span className={s.nota}>
                Pega el link de Vimeo (o solo el número).
              </span>
            </div>
            <div className={s.dos}>
              <div
                className={s.campos}
                style={{
                  gridTemplateColumns: "1fr 1fr",
                  alignContent: "start",
                }}
              >
                <label className={`${s.campo} ${s.ancho4}`}>
                  Link de Vimeo
                  <input
                    value={d.vimeo}
                    onChange={(e) => campo("vimeo", e.target.value)}
                    placeholder="https://vimeo.com/1252519050"
                  />
                </label>
                <div className={`${s.campo} ${s.ancho4}`}>
                  Formato
                  <div className={s.renglon}>
                    {(["16:9", "4:3"] as const).map((f) => (
                      <button
                        key={f}
                        className={d.prop === f ? s.chipActivo : s.chip}
                        onClick={() => campo("prop", f)}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                {faltante && (
                  <p className={`${s.nota} ${s.ancho4}`}>{faltante}</p>
                )}
              </div>
              <div
                className={s.videoVista}
                style={{ aspectRatio: String(prop) }}
              >
                {vimeo && (
                  <iframe
                    src={`https://player.vimeo.com/video/${vimeo}?title=0&byline=0&portrait=0&dnt=1&color=213550`}
                    title="Vista del video"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
            </div>
          </section>

          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>2 · Título</h2>
              <span className={s.nota}>
                Un renglón por línea. **Entre asteriscos** = renglón en
                negritas.
              </span>
            </div>
            <div className={s.dos}>
              <label className={s.campo}>
                Español
                <textarea
                  style={{ minHeight: 110 }}
                  value={d.tituloEs}
                  onChange={(e) => campo("tituloEs", e.target.value)}
                  placeholder={"Arranque de Obra\n**Casa La Presa**"}
                />
              </label>
              <label className={s.campo}>
                English
                <textarea
                  style={{ minHeight: 110 }}
                  value={d.tituloEn}
                  onChange={(e) => campo("tituloEn", e.target.value)}
                />
              </label>
            </div>
          </section>

          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>3 · Texto</h2>
              <span className={s.nota}>
                Línea en blanco entre párrafos; **asteriscos** = negritas. Si no
                escribes el inglés, sale el español.
              </span>
            </div>
            <div className={s.dos}>
              <label className={s.campo}>
                Español
                <textarea
                  value={d.textoEs}
                  onChange={(e) => campo("textoEs", e.target.value)}
                />
              </label>
              <label className={s.campo}>
                English
                <textarea
                  value={d.textoEn}
                  onChange={(e) => campo("textoEn", e.target.value)}
                />
              </label>
              <label className={s.campo}>
                Etiquetas (opcional, separadas por coma)
                <input
                  value={d.etiquetasEs}
                  onChange={(e) => campo("etiquetasEs", e.target.value)}
                  placeholder="Duplex, Mano de Obra, Concreto"
                />
              </label>
              <label className={s.campo}>
                Tags
                <input
                  value={d.etiquetasEn}
                  onChange={(e) => campo("etiquetasEn", e.target.value)}
                />
              </label>
            </div>
          </section>

          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>4 · Ficha</h2>
              <span className={s.nota}>
                Proyecto / Cliente / Tipo / año (abajo del texto).
              </span>
            </div>
            <div className={s.campos}>
              <label className={s.campo}>
                Proyecto
                <input
                  value={d.proyecto}
                  onChange={(e) => campo("proyecto", e.target.value)}
                />
              </label>
              <label className={s.campo}>
                Cliente
                <input
                  value={d.cliente}
                  onChange={(e) => campo("cliente", e.target.value)}
                />
              </label>
              <label className={s.campo}>
                Tipo
                <select
                  value={d.tipo}
                  onChange={(e) => campo("tipo", e.target.value as Categoria)}
                >
                  {FILTROS.filter((f) => f.id !== "todo").map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className={s.campo}>
                Año
                <input
                  value={d.year}
                  onChange={(e) => campo("year", e.target.value)}
                />
              </label>
            </div>
          </section>
        </>
      )}
    </Marco>
  );
}
