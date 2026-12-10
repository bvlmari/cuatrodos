"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Marco, { AvisoAlmacen } from "../../_lib/Marco";
import s from "../../_lib/boh.module.css";
import {
  aParrafos,
  cargarCatalogo,
  deParrafos,
  guardarCatalogo,
  slugDe,
  subirFoto,
  type Estado,
} from "../../_lib/cliente";
import {
  FORMATOS,
  TAMANOS,
  autoAcomodar,
  desdeLaminas,
  geometria,
} from "../../../catalogo/laminas";
import type {
  Categoria,
  FotoGen,
  FotoLamina,
  LaminaGen,
  ProyectoCat,
} from "../../../catalogo/tipos";
import { CIUDAD_DEFAULT, FILTROS } from "../../../components/landing/sesiones";

/*
  Generador de proyectos de fotos (la plantilla de las páginas de proyecto):
  1. Datos (título, por, categoría, ciudad, año, créditos)
  2. Fotos: se suben, se acomodan solas en láminas y luego se ajustan (orden, pegadas,
     grande y chica, tamaño, formato de recorte)
  3. Portada de la lista de la página inicial
  4. Texto en español e inglés
  "Vista previa" abre la página tal cual quedaría; "Publicar" la guarda y sale en la página.
*/

type Datos = {
  titulo: string;
  nombre: string;
  por: string;
  year: string;
  categoria: Categoria | "";
  ciudad: string;
  creditos: string;
  textoEs: string;
  textoEn: string;
  portada: string;
  portada2: string;
};

const VACIO: Datos = {
  titulo: "",
  nombre: "",
  por: "",
  year: String(new Date().getFullYear()),
  categoria: "",
  ciudad: "",
  creditos: "Rodolfo López Castillo",
  textoEs: "",
  textoEn: "",
  portada: "",
  portada2: "",
};

const CREDITO_DEFAULT = "Rodolfo López Castillo";
const VISTA = { w: 1268, h: 960 }; // recuadro de las fotos (para la miniatura de cada lámina)

// miniatura de una lámina: las fotos centradas en el recuadro, como en la página
function MiniLamina({ fotos }: { fotos: FotoLamina[] }) {
  if (!fotos.length) return <div className={s.vista} />;
  const x0 = Math.min(...fotos.map((f) => f.x));
  const y0 = Math.min(...fotos.map((f) => f.y));
  const x1 = Math.max(...fotos.map((f) => f.x + f.w));
  const y1 = Math.max(...fotos.map((f) => f.y + f.h));
  const dx = (VISTA.w - (x1 - x0)) / 2 - x0;
  const dy = (VISTA.h - (y1 - y0)) / 2 - y0;
  const pct = (n: number, t: number) => `${(n / t) * 100}%`;
  return (
    <div className={s.vista}>
      {fotos.map((f, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={f.src}
          alt=""
          loading="lazy"
          style={{
            left: pct(f.x + dx, VISTA.w),
            top: pct(f.y + dy, VISTA.h),
            width: pct(f.w, VISTA.w),
            height: pct(f.h, VISTA.h),
          }}
        />
      ))}
    </div>
  );
}

export default function EditorProyecto() {
  const { slug } = useParams<{ slug: string }>();
  const nuevo = slug === "nuevo";
  const router = useRouter();

  const [estado, setEstado] = useState<Estado | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [d, setD] = useState<Datos>(VACIO);
  const [laminas, setLaminas] = useState<LaminaGen[]>([]);
  // proyectos hechos a mano: mientras no se toquen las fotos, se guardan tal cual estaban
  const [original, setOriginal] = useState<FotoLamina[][] | null>(null);
  const [tocado, setTocado] = useState(true);
  const [cambios, setCambios] = useState(false);
  const [subiendo, setSubiendo] = useState<{
    hechas: number;
    total: number;
  } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [arrastra, setArrastra] = useState<number | null>(null);
  const [destino, setDestino] = useState<number | null>(null);
  const [zonaActiva, setZonaActiva] = useState(false);
  const subidas = useRef<string[]>([]); // fotos subidas en esta sesión (para borrar las que no se usen)
  const inputFotos = useRef<HTMLInputElement>(null);
  const inputPortada = useRef<HTMLInputElement>(null);
  const portadaQue = useRef<"portada" | "portada2">("portada");

  // cargar
  useEffect(() => {
    cargarCatalogo().then(
      (e) => {
        setEstado(e);
        if (location.search.includes("publicado=1")) {
          setAviso("Publicado ✓");
          history.replaceState(null, "", location.pathname);
        }
        if (nuevo) return;
        const p = e.catalogo.proyectos.find((x) => x.slug === slug);
        if (!p) return setError("Ese proyecto no existe (¿lo eliminaron?)");
        setD({
          titulo: p.titulo,
          nombre: p.nombre ?? "",
          por: p.por ?? "",
          year: p.year,
          categoria: p.categoria ?? "",
          ciudad: p.ciudad ?? "",
          creditos: (p.creditos ?? [CREDITO_DEFAULT]).join(", "),
          textoEs: deParrafos(p.texto?.es),
          textoEn: deParrafos(p.texto?.en),
          portada: p.portada,
          portada2: p.portada2 ?? "",
        });
        if (p.gen) {
          setLaminas(p.gen);
          setTocado(true);
        } else {
          setLaminas(desdeLaminas(p.laminas));
          setOriginal(p.laminas);
          setTocado(false);
        }
      },
      (e) => setError(String(e.message ?? e)),
    );
  }, [slug, nuevo]);

  // avisar antes de salir si hay cambios sin publicar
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
  const cambiarLaminas = useCallback((f: (l: LaminaGen[]) => LaminaGen[]) => {
    setLaminas(f);
    setTocado(true);
    setCambios(true);
  }, []);

  const fotos = useMemo(() => laminas.flatMap((l) => l.fotos), [laminas]);
  const geo = useMemo(
    () => (!tocado && original ? original : laminas.map(geometria)),
    [tocado, original, laminas],
  );

  // ---------- subir fotos ----------
  const carpeta = `proyectos/${slugDe(d.titulo || slug)}`;
  const subir = async (archivos: File[]) => {
    const imgs = archivos.filter((a) => a.type.startsWith("image/"));
    if (!imgs.length) return;
    setError("");
    setSubiendo({ hechas: 0, total: imgs.length });
    const res: (FotoGen | null)[] = new Array(imgs.length).fill(null);
    let sig = 0;
    let hechas = 0;
    const fallas: string[] = [];
    const trabajador = async () => {
      while (sig < imgs.length) {
        const i = sig++;
        try {
          res[i] = await subirFoto(imgs[i], carpeta);
          subidas.current.push(res[i]!.src);
        } catch (e) {
          fallas.push(`${imgs[i].name}: ${(e as Error).message}`);
        }
        setSubiendo({ hechas: ++hechas, total: imgs.length });
      }
    };
    await Promise.all([trabajador(), trabajador(), trabajador()]);
    setSubiendo(null);
    const nuevas = res.filter((x): x is FotoGen => !!x);
    if (nuevas.length) {
      cambiarLaminas((l) => [...l, ...autoAcomodar(nuevas)]);
      setD((x) => (x.portada ? x : { ...x, portada: nuevas[0].src }));
    }
    if (fallas.length) setError(`No se subieron: ${fallas.join(" · ")}`);
  };

  const subirPortada = async (archivo?: File) => {
    if (!archivo) return;
    setError("");
    setSubiendo({ hechas: 0, total: 1 });
    try {
      const f = await subirFoto(archivo, carpeta);
      subidas.current.push(f.src);
      campo(portadaQue.current, f.src);
    } catch (e) {
      setError((e as Error).message);
    }
    setSubiendo(null);
  };

  // ---------- láminas ----------
  const mover = (de: number, a: number) =>
    cambiarLaminas((l) => {
      if (a < 0 || a >= l.length || de === a) return l;
      const c = [...l];
      const [x] = c.splice(de, 1);
      c.splice(a, 0, x);
      return c;
    });
  const editar = (i: number, f: (l: LaminaGen) => LaminaGen) =>
    cambiarLaminas((l) => l.map((x, j) => (j === i ? f(x) : x)));
  const unir = (i: number) =>
    cambiarLaminas((l) => {
      const a = l[i];
      const b = l[i + 1];
      if (!b || a.fotos.length !== 1 || b.fotos.length !== 1) return l;
      const c = [...l];
      c.splice(i, 2, {
        tipo: "pegadas",
        tamano: "g",
        fotos: [a.fotos[0], b.fotos[0]],
      });
      return c;
    });
  const separar = (i: number) =>
    cambiarLaminas((l) => {
      const a = l[i];
      const c = [...l];
      c.splice(
        i,
        1,
        ...a.fotos.map((f): LaminaGen => ({
          tipo: "sola",
          tamano: a.tamano,
          fotos: [f],
        })),
      );
      return c;
    });
  const quitarFoto = (i: number, fi: number) => {
    // si era la portada, la portada pasa a la primera foto que quede
    const src = laminas[i]?.fotos[fi]?.src;
    setD((x) => ({
      ...x,
      portada: x.portada === src ? "" : x.portada,
      portada2: x.portada2 === src ? "" : x.portada2,
    }));
    cambiarLaminas((l) => {
      const a = l[i];
      const resto = a.fotos.filter((_, k) => k !== fi);
      const c = [...l];
      if (!resto.length) c.splice(i, 1);
      else c[i] = { ...a, tipo: "sola", fotos: resto };
      return c;
    });
  };
  const reacomodar = () => cambiarLaminas(() => autoAcomodar(fotos));

  // ---------- armar y guardar ----------
  const armar = (slugFinal: string): ProyectoCat => {
    const creditos = d.creditos
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    const es = aParrafos(d.textoEs);
    const en = aParrafos(d.textoEn);
    const lams = geo.filter((l) => l.length);
    return {
      slug: slugFinal,
      titulo: d.titulo.trim(),
      ...(d.nombre.trim() ? { nombre: d.nombre.trim() } : {}),
      ...(d.por.trim() ? { por: d.por.trim() } : {}),
      year: d.year.trim(),
      ...(d.categoria ? { categoria: d.categoria } : {}),
      ...(d.ciudad.trim() && d.ciudad.trim() !== CIUDAD_DEFAULT
        ? { ciudad: d.ciudad.trim() }
        : {}),
      portada: d.portada || fotos[0]?.src || "",
      ...(d.portada2 ? { portada2: d.portada2 } : {}),
      ...(creditos.length &&
      !(creditos.length === 1 && creditos[0] === CREDITO_DEFAULT)
        ? { creditos }
        : {}),
      laminas: lams,
      ...(tocado ? { gen: laminas } : {}),
      ...(es.length || en.length
        ? { texto: { es, en: en.length ? en : es } }
        : {}),
    };
  };

  const faltante = !d.titulo.trim()
    ? "Falta el título"
    : !(d.portada || fotos[0])
      ? "Falta la portada (sube al menos una foto)"
      : "";

  const publicar = async () => {
    if (!estado || faltante) return;
    setGuardando(true);
    setError("");
    setAviso("Publicando…");
    try {
      const lista = estado.catalogo.proyectos;
      let slugFinal = slug;
      if (nuevo) {
        const base = slugDe(d.titulo);
        slugFinal = base;
        for (let k = 2; lista.some((p) => p.slug === slugFinal); k++)
          slugFinal = `${base}-${k}`;
      }
      const p = armar(slugFinal);
      const proyectos = nuevo
        ? [p, ...lista] // los nuevos salen hasta arriba de la lista (se pueden mover)
        : lista.map((x) => (x.slug === slug ? p : x));
      const usadas = new Set([
        p.portada,
        p.portada2,
        ...p.laminas.flat().map((f) => f.src),
      ]);
      const descartadas = subidas.current.filter((u) => !usadas.has(u));
      const c = await guardarCatalogo(
        { ...estado.catalogo, proyectos },
        descartadas,
      );
      subidas.current = subidas.current.filter((u) => usadas.has(u));
      setEstado({ ...estado, catalogo: c });
      setCambios(false);
      setAviso("Publicado ✓");
      if (nuevo) router.replace(`/boh/proyectos/${slugFinal}?publicado=1`);
    } catch (e) {
      setAviso("");
      setError((e as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const vistaPrevia = () => {
    try {
      localStorage.setItem(
        "cd-vista-previa",
        JSON.stringify(armar(nuevo ? slugDe(d.titulo) : slug)),
      );
      window.open("/boh/vista-previa", "_blank");
    } catch {
      setError("No se pudo abrir la vista previa");
    }
  };

  const titulo = nuevo ? "Nuevo proyecto" : d.titulo || "Proyecto";
  const sinAlmacen = estado && !estado.almacen;

  return (
    <Marco
      ruta={[
        { label: "Proyectos", href: "/boh/proyectos" },
        { label: nuevo ? "Nuevo" : "Editar" },
      ]}
      titulo={titulo}
      acciones={
        <>
          <span className={`${s.estado} ${error ? s.error : ""}`}>
            {error || aviso || (cambios ? "Cambios sin publicar" : "")}
          </span>
          {!nuevo && !cambios && geo.some((l) => l.length) && (
            <Link
              href={`/proyectos/${slug}`}
              target="_blank"
              className={s.botonClaro}
            >
              Ver página
            </Link>
          )}
          <button
            className={s.botonClaro}
            onClick={vistaPrevia}
            disabled={!fotos.length}
          >
            Vista previa
          </button>
          <button
            className={s.boton}
            onClick={publicar}
            disabled={
              !estado ||
              !!faltante ||
              guardando ||
              !!subiendo ||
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
          {/* 1. datos */}
          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>1 · Datos</h2>
              <span className={s.nota}>
                Salen en la lista de la página inicial y a la derecha de la
                página.
              </span>
            </div>
            <div className={s.campos}>
              <label className={`${s.campo} ${s.ancho2}`}>
                Título
                <input
                  value={d.titulo}
                  onChange={(e) => campo("titulo", e.target.value)}
                  placeholder="Casa Walden"
                />
              </label>
              <label className={`${s.campo} ${s.ancho2}`}>
                Por (diseño / cliente)
                <input
                  value={d.por}
                  onChange={(e) => campo("por", e.target.value)}
                  placeholder="Walden"
                />
              </label>
              <label className={s.campo}>
                Categoría
                <select
                  value={d.categoria}
                  onChange={(e) =>
                    campo("categoria", e.target.value as Categoria | "")
                  }
                >
                  <option value="">—</option>
                  {FILTROS.filter((f) => f.id !== "todo").map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className={s.campo}>
                Ciudad
                <input
                  value={d.ciudad}
                  onChange={(e) => campo("ciudad", e.target.value)}
                  placeholder={CIUDAD_DEFAULT}
                />
              </label>
              <label className={s.campo}>
                Año
                <input
                  value={d.year}
                  onChange={(e) => campo("year", e.target.value)}
                  inputMode="numeric"
                />
              </label>
              <label className={s.campo}>
                Nombre en la ficha (opcional)
                <input
                  value={d.nombre}
                  onChange={(e) => campo("nombre", e.target.value)}
                  placeholder={d.titulo}
                />
              </label>
              <label className={`${s.campo} ${s.ancho4}`}>
                Créditos © (separados por coma)
                <input
                  value={d.creditos}
                  onChange={(e) => campo("creditos", e.target.value)}
                />
              </label>
            </div>
          </section>

          {/* 2. fotos */}
          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>
                2 · Fotos · {fotos.length} fotos en {laminas.length} láminas
              </h2>
              <div className={s.acciones}>
                {fotos.length > 1 && (
                  <button className={s.mini} onClick={reacomodar}>
                    Reacomodar todo automático
                  </button>
                )}
              </div>
            </div>
            <div
              className={`${s.zona} ${zonaActiva ? s.zonaActiva : ""}`}
              onClick={() => inputFotos.current?.click()}
              onDragOver={(e) => {
                if (arrastra !== null) return;
                e.preventDefault();
                setZonaActiva(true);
              }}
              onDragLeave={() => setZonaActiva(false)}
              onDrop={(e) => {
                if (arrastra !== null) return;
                e.preventDefault();
                setZonaActiva(false);
                subir([...e.dataTransfer.files]);
              }}
            >
              <b>+ Subir fotos</b> — arrástralas aquí o pícale para escoger. Se
              acomodan solas; luego las ajustas.
              <input
                ref={inputFotos}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => {
                  subir([...(e.target.files ?? [])]);
                  e.target.value = "";
                }}
              />
            </div>
            {subiendo && (
              <p className={s.subiendo}>
                Subiendo {subiendo.hechas} de {subiendo.total}…
              </p>
            )}
            {!tocado && original && (
              <p className={s.subiendo}>
                Este proyecto está acomodado a mano: se queda igual mientras no
                muevas sus fotos.
              </p>
            )}
            <div className={s.laminas}>
              {laminas.map((l, i) => (
                <div
                  key={`${i}-${l.fotos.map((f) => f.src).join()}`}
                  className={`${s.lamina} ${arrastra === i ? s.laminaArrastrando : ""} ${destino === i && arrastra !== i ? s.laminaDestino : ""}`}
                  onDragOver={(e) => {
                    if (arrastra === null) return;
                    e.preventDefault();
                    setDestino(i);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (arrastra !== null) mover(arrastra, i);
                    setArrastra(null);
                    setDestino(null);
                  }}
                >
                  <div
                    className={s.laminaCabeza}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      setArrastra(i);
                    }}
                    onDragEnd={() => {
                      setArrastra(null);
                      setDestino(null);
                    }}
                    title="Arrastra para cambiar el orden"
                  >
                    <span>⠿ Lámina {i + 1}</span>
                    <span>
                      <button
                        className={s.mini}
                        onClick={() => mover(i, i - 1)}
                        disabled={i === 0}
                        aria-label="Antes"
                      >
                        ←
                      </button>
                      <button
                        className={s.mini}
                        onClick={() => mover(i, i + 1)}
                        disabled={i === laminas.length - 1}
                        aria-label="Después"
                      >
                        →
                      </button>
                    </span>
                  </div>
                  <MiniLamina fotos={geo[i] ?? []} />
                  <div className={s.laminaControles}>
                    {l.fotos.length === 2 ? (
                      <div className={s.renglon}>
                        <span className={s.etiqueta}>Tipo</span>
                        {(
                          [
                            ["pegadas", "Pegadas"],
                            ["grande-chica", "Grande y chica"],
                          ] as const
                        ).map(([t, label]) => (
                          <button
                            key={t}
                            className={l.tipo === t ? s.chipActivo : s.chip}
                            onClick={() =>
                              editar(i, (x) => ({ ...x, tipo: t }))
                            }
                          >
                            {label}
                          </button>
                        ))}
                        <button className={s.mini} onClick={() => separar(i)}>
                          Separar
                        </button>
                      </div>
                    ) : (
                      <div className={s.renglon}>
                        <span className={s.etiqueta}>Tipo</span>
                        <span className={s.chipActivo}>Sola</span>
                        {laminas[i + 1]?.fotos.length === 1 && (
                          <button className={s.mini} onClick={() => unir(i)}>
                            Unir con la siguiente →
                          </button>
                        )}
                      </div>
                    )}
                    <div className={s.renglon}>
                      <span className={s.etiqueta}>Tamaño</span>
                      {TAMANOS.map((t) => (
                        <button
                          key={t.id}
                          className={l.tamano === t.id ? s.chipActivo : s.chip}
                          onClick={() =>
                            editar(i, (x) => ({ ...x, tamano: t.id }))
                          }
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    {l.fotos.map((f, fi) => (
                      <div key={fi} className={s.fotoRenglon}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={f.src} alt="" loading="lazy" />
                        <div>
                          <div className={s.renglon}>
                            {FORMATOS.map((fo) => (
                              <button
                                key={fo}
                                className={
                                  f.formato === fo ? s.chipActivo : s.chip
                                }
                                onClick={() =>
                                  editar(i, (x) => ({
                                    ...x,
                                    fotos: x.fotos.map((y, k) =>
                                      k === fi ? { ...y, formato: fo } : y,
                                    ),
                                  }))
                                }
                              >
                                {fo}
                              </button>
                            ))}
                            {l.fotos.length === 2 && fi === 0 && (
                              <button
                                className={s.mini}
                                title="Cambiar de lugar las dos fotos"
                                onClick={() =>
                                  editar(i, (x) => ({
                                    ...x,
                                    fotos: [x.fotos[1], x.fotos[0]],
                                  }))
                                }
                              >
                                ⇄
                              </button>
                            )}
                          </div>
                          <div className={s.renglon}>
                            {d.portada === f.src ? (
                              <span className={s.marca}>PORTADA</span>
                            ) : d.portada2 === f.src ? (
                              <span className={s.marca}>PORTADA 2</span>
                            ) : (
                              <>
                                <button
                                  className={s.mini}
                                  onClick={() => campo("portada", f.src)}
                                >
                                  Portada
                                </button>
                                <button
                                  className={s.mini}
                                  onClick={() => campo("portada2", f.src)}
                                >
                                  Portada 2
                                </button>
                              </>
                            )}
                            <button
                              className={s.mini}
                              onClick={() => quitarFoto(i, fi)}
                            >
                              Quitar
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {!laminas.length && (
              <p className={s.nota}>
                Sin fotos el proyecto solo sale en la lista (sin página propia).
              </p>
            )}
          </section>

          {/* 3. portada */}
          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>3 · Portada de la lista</h2>
              <span className={s.nota}>
                La foto que sale en la página inicial al pasar por el título (se
                recorta vertical). Escógela en las fotos de arriba o sube otra.
              </span>
            </div>
            <div className={s.portadas}>
              {(
                [
                  ["portada", "Portada"],
                  ["portada2", "Portada 2 (derecha, opcional)"],
                ] as const
              ).map(([k, label]) => (
                <div key={k} className={s.portada}>
                  <div className={s.hueco}>
                    {d[k] || (k === "portada" && fotos[0]) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={d[k] || fotos[0].src} alt="" />
                    ) : (
                      <span>
                        {k === "portada2"
                          ? "Se repite la portada"
                          : "Sin portada"}
                      </span>
                    )}
                  </div>
                  <div className={s.nota}>{label}</div>
                  <div className={s.renglon}>
                    <button
                      className={s.mini}
                      onClick={() => {
                        portadaQue.current = k;
                        inputPortada.current?.click();
                      }}
                    >
                      Subir otra
                    </button>
                    {k === "portada2" && d.portada2 && (
                      <button
                        className={s.mini}
                        onClick={() => campo("portada2", "")}
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <input
                ref={inputPortada}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  subirPortada(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
          </section>

          {/* 4. texto */}
          <section className={s.seccion}>
            <div className={s.seccionTitulo}>
              <h2>4 · Texto</h2>
              <span className={s.nota}>
                Deja una línea en blanco entre párrafos. Lo que va entre
                **asteriscos** sale en negritas. Si no escribes el inglés, sale
                el español.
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
            </div>
          </section>
        </>
      )}
    </Marco>
  );
}
