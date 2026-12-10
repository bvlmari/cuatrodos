"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./Landing.module.css";
import Talon, { TALON_H } from "../Talon";
import v from "./LandingVertical.module.css";
import {
  CIUDAD_DEFAULT,
  FILTROS,
  type Categoria,
  type Sesion,
} from "./sesiones";
import { useSesiones } from "../../catalogo/Contexto";
import {
  FONTS,
  LS_IDIOMA,
  LS_INVERTIDO,
  MIN_GAP,
  POP,
  SLIDE_EVERY,
  T,
  TEXTOS,
  VERTICAL,
  ease,
  easeOut,
  fetchWithProgress,
  guardar,
  introVista,
  leer,
  marcarIntroVista,
  SS_INTRO,
  SUBRAYADO,
  seg,
  useMedia,
  type BootState,
  type Idioma,
  type SlideState,
} from "./comun";

/*
  Página inicial VERTICAL (celular): open_talon_vertical.pdf (versión 3: 1080 x 1920).
  Diseño de 1080 x 1920 (vertical.pdf). Llena toda la pantalla: si es más alargada, la foto crece.
  - Misma entrada que la horizontal: 4 cuadros de carga -> "cuatrodos" -> esquina -> rectángulo 4:1.
  - "Proyectos" + "Todo": menú desplegable de filtros (igual que en la horizontal).
  - Las sesiones van en una fila que se desliza en HORIZONTAL.
  - El scroll VERTICAL sube toda la página y aparece el talón.
  - La foto: van pasando las portadas; al tocar una sesión pasa a la suya.
*/

const W = 1080;
const H = 1920; // diseño de 1080 x 1920; en pantallas más alargadas (iPhone) la página se alarga, sin barras
const FOOT_H = TALON_H.celular; // talón vertical
// foto de margen a margen, debajo de la fila de sesiones; abajo los datos de la sesión
const FOTO_H = 1290;
const INFO_TOP = 1746;
const NAV_HREFS = ["/", "/video", "/registro", "/acerca", "/contacto"];

// tiempos de la entrada (los mismos de la horizontal)
const C_OUT = T.hold + T.fade + T.word;
const C_IN = C_OUT + T.inDelay;
const C_RECT = C_IN + T.inLogo + T.logoHold;
const NAV0 = C_IN + 0.3;
const FILTER0 = C_IN + 0.5;
const SIDE0 = C_IN + 0.8;
const PHOTO0 = C_IN + 0.9;
const UNLOCK = SIDE0 + 0.4;
const SETTLED = Math.max(
  C_RECT + T.toRect,
  FILTER0 + 6 * 0.12 + T.navDur,
  SIDE0 + 5 * T.sideStep + T.sideDur,
  PHOTO0 + 1.4,
);
const RESUME_AFTER = 8; // s: después de tocar una sesión, vuelven a pasar las portadas solas

// orden de la fila de filtros del diseño (+ Obra al final)
const ORDEN_FILTROS: (Categoria | "todo")[] = [
  "todo",
  "vivienda",
  "interiores",
  "comercial",
  "oficinas",
  "espacio-publico",
  "obra",
];

const BOOT = `(function(){
  var d = window.__lv = { t0: performance.now(), at: [null,null,null,null], react: false, done: 0, n: 1 };
  try { if (localStorage.getItem('${LS_INVERTIDO}') === '1') document.querySelector('[data-lv-frame]').classList.add('${s.invertido}'); } catch (e) {}
  var POP = ${POP}, GAP = ${MIN_GAP};
  var canvas = document.querySelector('[data-lv-canvas]');
  var stage = document.querySelector('[data-lv-stage]');
  var sq = document.querySelectorAll('[data-lv-sq]');
  var bar = document.querySelector('[data-lv-stage] .bar-el');
  function fit(){
    var cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw) return;
    var k = Math.min(cw / ${W}, ch / ${H}), alto = ch / k;
    stage.style.transform = 'translateX(' + (cw - ${W} * k) / 2 + 'px) scale(' + k + ')'; stage.style.visibility = 'visible';
    if (bar) bar.style.top = (alto - 51) / 2 + 'px';
  }
  fit(); window.addEventListener('resize', fit);
  try { if (sessionStorage.getItem('${SS_INTRO}') === '1') { d.skip = true; if (bar) bar.style.opacity = '0'; return; } } catch (e) {}
  var srcs = [].slice.call(document.querySelectorAll('script[src]:not([nomodule])'));
  d.n = srcs.length || 1;
  srcs.forEach(function(s){
    var e = performance.getEntriesByName(s.src)[0];
    if (e && e.responseEnd > 0) { d.done++; return; }
    var f = function(){ d.done++; };
    s.addEventListener('load', f, { once: true }); s.addEventListener('error', f, { once: true });
  });
  (function frame(){
    if (d.react) return;
    var now = (performance.now() - d.t0) / 1000;
    var p = d.done / d.n * 0.75;
    for (var i = 0; i < 4; i++) {
      if (d.at[i] == null && p >= (i + 1) / 4 - 1e-6 && (i === 0 ? now > 0.4 : d.at[i-1] != null && now - d.at[i-1] > GAP)) d.at[i] = now;
    }
    for (var j = 0; j < 4; j++) {
      var a = d.at[j], k = a == null ? 0 : Math.min(1, (now - a) / POP);
      sq[j].style.transform = 'scaleX(' + (1 - Math.pow(1 - k, 3)) + ')';
    }
    requestAnimationFrame(frame);
  })();
})();`;

export default function LandingVertical() {
  const SESIONES = useSesiones(); // del catálogo (BOH)
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const filaRef = useRef<HTMLDivElement>(null);
  const photoRefs = useRef<(HTMLImageElement | null)[]>([null, null]);
  const scaleRef = useRef(1);
  const [filtro, setFiltro] = useState<Categoria | "todo">("todo");
  const [settled, setSettled] = useState(false);
  const [idioma, setIdioma] = useState<Idioma>("es");
  const [invertido, setInvertido] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [listaAbierta, setListaAbierta] = useState(false); // "Proyectos": lista vertical
  const [actual, setActual] = useState<Sesion>(SESIONES[0]); // la sesión de la foto
  const menuRef = useRef<HTMLDivElement>(null);
  // el menú se cierra al tocar afuera o con Esc
  useEffect(() => {
    if (!menuAbierto) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuAbierto(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuAbierto(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuAbierto]);
  const activo = useMedia(VERTICAL) === true;
  const tx = TEXTOS[idioma];

  const visibles = useMemo(
    () =>
      filtro === "todo"
        ? SESIONES
        : SESIONES.filter((x) => x.categoria === filtro),
    [filtro, SESIONES],
  );
  const visiblesRef = useRef(visibles);
  useEffect(() => {
    visiblesRef.current = visibles;
  });
  const filtros = ORDEN_FILTROS.map((id) =>
    FILTROS.find((f) => f.id === id)!,
  ).filter(
    (f) => f.id === "todo" || SESIONES.some((x) => x.categoria === f.id),
  );

  // ---------- idioma y colores (los mismos que la horizontal) ----------
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const i = leer(LS_IDIOMA);
      setIdioma(
        i === "en" || i === "es"
          ? i
          : navigator.language.toLowerCase().startsWith("es")
            ? "es"
            : "en",
      );
      setInvertido(leer(LS_INVERTIDO) === "1");
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const cambiarIdioma = (i: Idioma) => {
    setIdioma(i);
    guardar(LS_IDIOMA, i);
  };
  const invertir = () => {
    setInvertido((x) => {
      guardar(LS_INVERTIDO, x ? "0" : "1");
      return !x;
    });
  };
  const T_ = (str: string) => (
    <span key={idioma} className={s.t}>
      {str}
    </span>
  );

  // ---------- escala + scroll vertical (solo lleva al talón) ----------
  useEffect(() => {
    const frame = frameRef.current!;
    const canvas = canvasRef.current!;
    const stage = stageRef.current!;
    const spacer = spacerRef.current!;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const S = Math.min(
        FOOT_H,
        Math.max(0, frame.scrollTop / scaleRef.current),
      );
      pageRef.current!.style.transform = `translateY(${-S}px)`;
    };
    const q = (sel: string) => stage.querySelector<HTMLElement>(sel)!;
    const fit = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (!cw) return; // escondida (ventana horizontal)
      // llena toda la pantalla (sin barras): a lo ancho; el alto que sobra lo absorbe la foto
      const k = Math.min(cw / W, ch / H);
      const alto = ch / k;
      const extra = alto - H;
      const S = frame.scrollTop / scaleRef.current;
      scaleRef.current = k;
      stage.style.transform = `translateX(${(cw - W * k) / 2}px) scale(${k})`;
      stage.style.visibility = "visible";
      stage.style.height = `${alto}px`;
      pageRef.current!.style.height = `${alto}px`;
      const talon = q("#contacto-vertical");
      talon.style.top = `${alto}px`;
      // si la pantalla es más ancha que el diseño, el talón llega de orilla a orilla
      // (sin franjas del fondo a los lados): se "estira" con dos sombras del mismo color
      const m = (cw / k - W) / 2;
      talon.style.boxShadow =
        m > 0.5 ? `${-m}px 0 0 0 var(--ld-tinta), ${m}px 0 0 0 var(--ld-tinta)` : "";
      q(".photo-el").style.height = `${FOTO_H + extra}px`;
      q(".info-v").style.top = `${INFO_TOP + extra}px`;
      q(".bar-el").style.top = `${(alto - 51) / 2}px`;
      q(".word-el").style.top = `${(alto - 51) / 2 - 1.5}px`;
      spacer.style.height = `${FOOT_H * k}px`;
      frame.scrollTop = S * k;
      apply();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    fit();
    window.addEventListener("resize", fit);
    frame.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", fit);
      frame.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // ---------- foto: portadas que van pasando ----------
  const slide = useRef<SlideState>({
    front: 0,
    current: "",
    index: 0,
    hover: false,
  });
  const showPhoto = useCallback((ses: Sesion) => {
    const src = ses.portada;
    const st = slide.current;
    if (src === st.current) return;
    st.current = src;
    const back = photoRefs.current[1 - st.front]!;
    const front = photoRefs.current[st.front]!;
    back.style.transition = "none";
    back.style.opacity = "0";
    void back.offsetWidth;
    back.style.transition = "";
    back.src = src;
    const reveal = () => {
      if (st.current !== src) return;
      back.style.zIndex = "2";
      front.style.zIndex = "1";
      back.style.opacity = "1";
      st.front = 1 - st.front;
      setActual(ses);
    };
    back.decode().then(reveal, reveal);
  }, []);
  const scheduleNext = useCallback(
    (primeraEspera = SLIDE_EVERY) => {
      const st = slide.current;
      const loop = (espera: number) => {
        clearTimeout(st.timer);
        st.timer = setTimeout(() => {
          const list = visiblesRef.current;
          if (!list.length) return;
          st.index = (st.index + 1) % list.length;
          showPhoto(list[st.index]);
          loop(SLIDE_EVERY);
        }, espera * 1000);
      };
      loop(primeraEspera);
    },
    [showPhoto],
  );
  useEffect(() => {
    if (!settled) return;
    let cancelled = false;
    (async () => {
      for (const x of SESIONES) {
        if (cancelled) return;
        const img = new Image();
        img.src = x.portada;
        await img.decode().catch(() => {});
      }
    })();
    scheduleNext();
    const st = slide.current;
    return () => {
      cancelled = true;
      clearTimeout(st.timer);
    };
  }, [settled, scheduleNext, SESIONES]);

  // tocar (o pasar el cursor por) una sesión: su portada; luego siguen pasando solas
  const elegirSesion = (i: number) => {
    const st = slide.current;
    st.index = i;
    showPhoto(visibles[i]);
    if (settled) scheduleNext(RESUME_AFTER);
  };
  const elegirFiltro = (id: Categoria | "todo") => {
    setMenuAbierto(false);
    if (id === filtro) return;
    setFiltro(id);
    filaRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    const lista =
      id === "todo" ? SESIONES : SESIONES.filter((x) => x.categoria === id);
    slide.current.index = 0;
    if (lista.length) showPhoto(lista[0]);
    if (settled) scheduleNext();
  };

  // ---------- animación de entrada ----------
  useEffect(() => {
    if (!activo) return;
    const stage = stageRef.current!;
    const frame = frameRef.current!;
    const q = (sel: string) => [...stage.querySelectorAll<HTMLElement>(sel)];
    const sq = q("[data-lv-sq]");
    const nav = q("[data-ld-nav]");
    const filters = q("[data-ld-filter]");
    const side = q("[data-ld-side]");
    const [bar] = q(".bar-el");
    const [word] = q(".word-el");
    const [logoText] = q(".logotext-el");
    const [logo] = q(".logo-el");
    const [lang] = q(".lang-el");
    const [photo] = q(".photo-el");
    const [info] = q(".info-v");
    let raf = 0;
    let cancelled = false;

    const first = SESIONES[0].portada;
    slide.current.current = first;
    const img0 = photoRefs.current[0]!;
    img0.src = first;
    img0.style.opacity = "1";
    img0.style.zIndex = "2";

    const fresh = window.__lv && !window.__lv.react ? window.__lv : null;
    const boot: BootState = fresh ?? {
      t0: performance.now(),
      at: [null, null, null, null],
      react: false,
      done: 1,
      n: 1,
    };
    boot.react = true;
    const assets = [first, ...FONTS];
    const units = assets.length + 1;
    const fracs = new Array(units).fill(0);
    const progress = () =>
      0.75 + (0.25 * fracs.reduce((a, b) => a + b, 0)) / units;
    const finish = (i: number) => () => (fracs[i] = 1);
    assets.forEach((url, i) =>
      fetchWithProgress(url, (f) => (fracs[i] = f)).then(finish(i), finish(i)),
    );
    if (document.readyState === "complete") fracs[units - 1] = 1;
    else window.addEventListener("load", finish(units - 1), { once: true });

    const draw = (u: number) => {
      sq.forEach((el) => (el.style.transform = "none"));
      const x = ease(seg(u, T.hold, T.fade));
      const o = 1 - ease(seg(u, C_OUT, T.out));
      bar.style.opacity = String(1 - x);
      word.style.opacity = String(x * o);
      const li = easeOut(seg(u, C_IN, T.inLogo));
      const r = ease(seg(u, C_RECT, T.toRect));
      logoText.style.opacity = String(li * (1 - r));
      logo.style.opacity = String(r);
      // menú y filtros: izquierda -> derecha
      nav.forEach((el, i) => {
        const k = easeOut(seg(u, NAV0 + i * T.navStep, T.navDur));
        el.style.opacity = String(k);
        el.style.transform = `translateX(${(1 - k) * -14}px)`;
      });
      lang.style.opacity = String(
        easeOut(seg(u, NAV0 + 5 * T.navStep, T.navDur)),
      );
      filters.forEach((el, i) => {
        const k = easeOut(seg(u, FILTER0 + i * 0.12, T.navDur));
        el.style.opacity = String(k);
        el.style.transform = `translateX(${(1 - k) * -14}px)`;
      });
      // sesiones: fade in + drop down, de izquierda a derecha
      side.forEach((el, i) => {
        const j = Math.min(i, 9);
        const k = easeOut(
          seg(
            u,
            SIDE0 + Math.floor(j / 2) * T.sideStep + (j % 2) * 0.06,
            T.sideDur,
          ),
        );
        el.style.opacity = String(k);
        el.style.transform = `translateY(${(1 - k) * -16}px)`;
      });
      const f = easeOut(seg(u, PHOTO0, 1.4));
      photo.style.opacity = String(f);
      photo.style.transform = `translateY(${(1 - f) * -10}px)`;
      info.style.opacity = String(easeOut(seg(u, PHOTO0 + 0.4, 1.2)));
      if (u >= UNLOCK) frame.style.overflowY = "auto";
    };

    // ya se vio la entrada en esta visita (o no se quieren animaciones): todo aparece de una vez
    const saltar = introVista();
    if (
      saltar ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      boot.react = true;
      draw(SETTLED + 1);
      if (saltar) stage.animate([{ opacity: 0 }, { opacity: 1 }], 600);
      const id = requestAnimationFrame(() => setSettled(true));
      return () => cancelAnimationFrame(id);
    }

    const at = boot.at;
    const t0 = boot.t0;
    let doneAt: number | null = null;
    let vista = false;
    const tick = () => {
      if (cancelled) return;
      const now = (performance.now() - t0) / 1000;
      const p = progress();
      for (let i = 0; i < 4; i++) {
        if (
          at[i] == null &&
          p >= (i + 1) / 4 - 1e-6 &&
          (i === 0
            ? now > 0.4
            : at[i - 1] != null && now - at[i - 1]! > MIN_GAP)
        ) {
          at[i] = now;
        }
      }
      if (at[3] == null || now < at[3] + POP) {
        sq.forEach((el, i) => {
          const a = at[i];
          el.style.transform = `scaleX(${a == null ? 0 : easeOut((now - a) / POP)})`;
        });
      } else {
        if (doneAt == null) doneAt = now;
        const u = now - doneAt;
        draw(u);
        // ya se vio la entrada (el logo llegó a la esquina): no se repite en esta visita
        if (u > C_IN && !vista) {
          vista = true;
          marcarIntroVista();
        }
        if (u > SETTLED) {
          setSettled(true);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [activo, SESIONES]);

  const irArriba = () =>
    frameRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  // si se llega con /#contacto (p. ej. desde Acerca), al terminar la entrada baja al talón
  useEffect(() => {
    if (!settled || window.location.hash !== "#contacto") return;
    const frame = frameRef.current!;
    frame.scrollTo({ top: frame.scrollHeight, behavior: "smooth" });
  }, [settled]);
  const txt = (...c: string[]) => [s.text, ...c].join(" ");

  return (
    <div
      ref={frameRef}
      className={`${s.frame} ${invertido ? s.invertido : ""}`}
      data-lv-frame
      suppressHydrationWarning
    >
      <div className={s.sticky}>
        <div ref={canvasRef} className={v.canvas} data-lv-canvas>
          <div
            ref={stageRef}
            className={`${v.stage} ${settled ? s.settled : ""}`}
            data-lv-stage
            suppressHydrationWarning
          >
            {/* toda la página sube junta con el scroll vertical */}
            <div ref={pageRef} className={v.page}>
              {/* header */}
              <a
                href="#inicio"
                className={s.logoLink}
                aria-label={tx.inicio}
                onClick={(e) => {
                  e.preventDefault();
                  frameRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
              <div
                className={`${s.logo} logo-el`}
                aria-label="cuatrodos"
                role="img"
              />
              <p className={txt(s.s45, s.bold, s.logoText, "logotext-el")}>
                cuatrodos
              </p>
              <nav className={v.nav}>
                {tx.navHeader.map((label, i) => (
                  <span key={i} className={v.navItem} data-ld-nav>
                    <Link
                      href={NAV_HREFS[i]}
                      className={s.hover}
                      // Fotografía es esta página: sale subrayada y solo sube al inicio
                      style={
                        i === 0
                          ? {
                              ...SUBRAYADO,
                              textUnderlineOffset: 8,
                              textDecorationThickness: 2.5,
                            }
                          : undefined
                      }
                      aria-current={i === 0 ? "page" : undefined}
                      onClick={
                        i === 0
                          ? (e) => {
                              e.preventDefault();
                              irArriba();
                            }
                          : undefined
                      }
                    >
                      {T_(label)}
                    </Link>
                  </span>
                ))}
              </nav>
              <button
                type="button"
                className={`${s.lang} lang-el`}
                style={{ left: 991.2, top: 36, width: 52.8, height: 51 }}
                aria-label={tx.invertir}
                aria-pressed={invertido}
                title={tx.invertir}
                onClick={invertir}
              />
              <p
                className={txt(s.s45)}
                style={{ left: 821, top: 36 }}
                data-ld-nav
              >
                <button
                  type="button"
                  className={`${s.idioma} ${idioma === "es" ? "" : s.idiomaApagado}`}
                  aria-pressed={idioma === "es"}
                  lang="es"
                  onClick={() => cambiarIdioma("es")}
                >
                  esp
                </button>
                /
                <button
                  type="button"
                  className={`${s.idioma} ${idioma === "en" ? "" : s.idiomaApagado}`}
                  aria-pressed={idioma === "en"}
                  lang="en"
                  onClick={() => cambiarIdioma("en")}
                >
                  eng
                </button>
              </p>

              {/* "Proyectos" + menú de filtros ("Todo"): al darle clic se despliegan las categorías */}
              <div ref={menuRef} className={v.filtros}>
                <span className={v.filtroWrap} data-ld-filter>
                  <button
                    type="button"
                    className={`${v.filtro} ${v.proyectosBoton} ${listaAbierta ? v.proyectosAbierto : ""}`}
                    aria-expanded={listaAbierta}
                    onClick={() => {
                      setMenuAbierto(false);
                      setListaAbierta((x) => !x);
                    }}
                  >
                    {T_(tx.proyectos)}
                  </button>
                  <span className={v.ancla}>
                    <button
                      type="button"
                      className={`${v.filtro} ${v.menuBoton} ${s.hover}`}
                      aria-haspopup="listbox"
                      aria-expanded={menuAbierto}
                      onClick={() => setMenuAbierto((x) => !x)}
                    >
                      {filtros.map((f) => (
                        <span
                          key={f.id}
                          className={v.menuEtiqueta}
                          style={{ opacity: f.id === filtro ? 1 : 0 }}
                          aria-hidden={f.id !== filtro}
                        >
                          {idioma === "en" ? f.en : f.label}
                        </span>
                      ))}
                    </button>
                    <span
                      className={`${v.opciones} ${menuAbierto ? v.abierto : ""}`}
                      role="listbox"
                      aria-hidden={!menuAbierto}
                    >
                      {filtros
                        .filter((f) => f.id !== filtro)
                        .map((f, k, arr) => (
                          <button
                            key={f.id}
                            type="button"
                            role="option"
                            aria-selected={false}
                            tabIndex={menuAbierto ? 0 : -1}
                            className={`${v.filtro} ${v.opcion} ${s.hover}`}
                            style={{
                              transitionDelay: `${(menuAbierto ? k : arr.length - 1 - k) * 0.07}s`,
                            }}
                            onClick={() => elegirFiltro(f.id)}
                          >
                            {T_(idioma === "en" ? f.en : f.label)}
                          </button>
                        ))}
                    </span>
                  </span>
                </span>
              </div>

              {/* sesiones: fila que se desliza en horizontal */}
              <div
                ref={filaRef}
                className={`${v.fila} ${menuAbierto || listaAbierta ? v.atenuada : ""}`}
              >
                {visibles.map((ses, i) => (
                  // si la sesión tiene página, al picarle te lleva a ella
                  <Link
                    key={ses.titulo}
                    href={ses.pagina ? `/proyectos/${ses.pagina}` : "#"}
                    className={`${v.sesion} ${s.hover}`}
                    onClick={
                      ses.pagina
                        ? undefined
                        : (e) => {
                            e.preventDefault();
                            elegirSesion(i);
                          }
                    }
                    onMouseEnter={() => elegirSesion(i)}
                  >
                    <span className={v.item} data-ld-side>
                      <span className={v.titulo}>{ses.titulo}</span>
                    </span>
                  </Link>
                ))}
              </div>

              {/* "Proyectos": la lista en vertical (como en la compu), encima de la foto */}
              <div
                className={`${v.listaV} ${listaAbierta && !menuAbierto ? v.listaAbierta : ""}`}
                aria-hidden={!listaAbierta}
              >
                {visibles.map((ses, i) => (
                  <Link
                    key={ses.titulo}
                    href={ses.pagina ? `/proyectos/${ses.pagina}` : "#"}
                    className={`${v.listaItem} ${s.hover}`}
                    style={{ transitionDelay: `${listaAbierta ? Math.min(i, 14) * 0.035 : 0}s` }}
                    tabIndex={listaAbierta ? 0 : -1}
                    onClick={
                      ses.pagina
                        ? undefined
                        : (e) => {
                            e.preventDefault();
                            setListaAbierta(false);
                            elegirSesion(i);
                          }
                    }
                  >
                    <span className={v.listaTitulo}>{ses.titulo}</span>
                  </Link>
                ))}
              </div>

              {/* foto */}
              <div className={`${v.photo} photo-el`}>
                {[0, 1].map((i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    ref={(el) => {
                      photoRefs.current[i] = el;
                    }}
                    className={s.photoLayer}
                    alt=""
                    width={1354}
                    height={1742}
                  />
                ))}
              </div>

              {/* datos de la sesión que está en la foto */}
              <div className={`${v.info} info-v`}>
                <div key={actual.titulo} className={v.infoCambio}>
                  <p className={v.infoTitulo}>
                    {actual.titulo}
                    {actual.por && (
                      <span className={v.infoPor}>
                        {" "}
                        {T_(tx.por)} {actual.por}
                      </span>
                    )}
                  </p>
                  {/* sin la categoría: ciudad · año (menos texto junto al talón) */}
                  <p className={v.infoDato}>
                    {actual.ciudad ?? CIUDAD_DEFAULT} · {actual.year}
                  </p>
                </div>
              </div>

              {/* talón */}
              <Talon
                vertical
                ancho={W}
                top={H}
                idioma={idioma}
                id="contacto-vertical"
                alInicio={irArriba}
              />
            </div>

            {/* carga: barra -> "cuatrodos" */}
            <p className={txt(s.s45, s.bold, v.word, "word-el")}>cuatrodos</p>
            <div
              className={`${v.bar} bar-el`}
              role="progressbar"
              aria-label={tx.cargando}
            >
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={s.sq}
                  style={{ left: i * 51 }}
                  data-lv-sq
                  suppressHydrationWarning
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div ref={spacerRef} aria-hidden />
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
    </div>
  );
}
