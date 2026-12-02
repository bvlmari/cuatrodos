"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./Landing.module.css";
import {
  FILTROS,
  SESIONES,
  topOf,
  type Categoria,
  type Sesion,
} from "./sesiones";
import {
  CONTACTO,
  FONTS,
  LS_IDIOMA,
  LS_INVERTIDO,
  MIN_GAP,
  POP,
  SLIDE_EVERY,
  T,
  TEXTOS,
  clamp,
  ease,
  easeOut,
  fetchWithProgress,
  guardar,
  leer,
  seg,
  type BootState,
  type Idioma,
  type SlideState,
  VERTICAL,
  useMedia,
} from "./comun";

/*
  Página inicial nueva de cuatrodos (opening_y_talón_pantalla_completa.pdf).
  PANTALLA COMPLETA: sin franjas negras. El diseño es de 1920 x 1080 y se escala al ancho de la
  ventana; si la ventana es más alta o más chaparra, lo que cambia es el alto de las fotos.
  1. Carga: 4 cuadros = barra de carga según lo que de verdad se descarga.
  2. Cross fade barra -> "cuatrodos" al centro.
  3. "cuatrodos" se desvanece del centro y aparece (fade in) en la esquina; ahí cross fade al rectángulo 4:1.
  4. Menú de arriba: fade in de izquierda a derecha.
  5. "Todo" aparece (fade in + drop down). Es un menú: al darle clic se despliegan las categorías
     hacia abajo; al elegir una se filtra la lista y el menú se vuelve a cerrar.
  6. Lista de sesiones: fade in + drop down de arriba hacia abajo; la foto aparece.
  7. Fotos (dos, lado a lado): si no tocas nada, van pasando las portadas; al poner el cursor en una
     sesión, pasan a las suyas (portada y portada2; mientras no haya segunda, se repite la portada).
  8. Scroll: el header y la foto se quedan quietos mientras pasa la lista. Al llegar al final,
     suben juntos y aparece el talón.
  9. Logo: con el cursor encima hace cross fade a "cuatrodos"; al quitarlo regresa al rectángulo.
  10. El recuadro de arriba a la derecha invierte los colores (fondo azul, texto crema).
  11. esp/eng cambia el idioma. Las dos opciones se recuerdan para la siguiente visita.
*/

// ---------- tiempos (segundos) ----------
const C_OUT = T.hold + T.fade + T.word;
const C_IN = C_OUT + T.inDelay;
const C_RECT = C_IN + T.inLogo + T.logoHold;
const NAV0 = C_IN + 0.3;
const TODO0 = C_IN + 0.6;
const SIDE0 = C_IN + 0.8;
const PHOTO0 = C_IN + 0.9;
const UNLOCK = SIDE0 + 0.4; // desde aquí ya se puede hacer scroll
const SETTLED = Math.max(
  C_RECT + T.toRect,
  TODO0 + T.sideDur,
  SIDE0 + 7 * T.sideStep + T.sideDur,
  PHOTO0 + 1.4,
);

// ---------- foto ----------
// el cross fade entre portadas dura 1.4 s (".photoLayer" en el CSS)

// ---------- lienzo (unidades del diseño de 1920 x 1080) ----------
const W = 1920;
const ALTO_MIN = 800; // si la ventana es más chaparra que esto, se escala por el alto (y sobra crema a los lados)
const FOOT_H = 273;
const DY = -17; // la lista arranca 17 más arriba que en el diseño anterior
const yDe = (i: number) => topOf(i) + DY;
// alto = alto visible del lienzo (1080 en 16:9)
const scrollEndFor = (n: number, alto = 1080) =>
  Math.max(0, yDe(Math.max(0, n - 1)) - (alto - 460)) + FOOT_H;
// fotos: dos lado a lado, SIEMPRE 3:4, pegadas al margen derecho (1884), de y = 164 hasta 36 antes del borde
// de abajo. Si la ventana cambia de alto, cambian de tamaño y se recorren de izquierda a derecha.
// El menú de arriba (menos el recuadro y esp/eng) se recorre junto con ellas.
const FOTOS = {
  right: 1884,
  top: 164,
  margen: 36,
  minLeft: 529.2, // nunca más a la izquierda que en el diseño (si sobra alto, queda aire abajo)
};
const NAV_MAX_DX = 354; // tope: "Contacto" nunca llega al recuadro de colores
function fotosPara(alto: number) {
  const maxH = ((FOTOS.right - FOTOS.minLeft) / 2) * (4 / 3);
  const h = Math.min(maxH, alto - FOTOS.top - FOTOS.margen);
  const w = h * 0.75; // cada foto 3:4
  return { left: FOTOS.right - 2 * w, top: FOTOS.top, width: 2 * w, height: h };
}

// ---------- contenido ----------
const NAV_X = [538.5, 759.3, 920.5, 1115.2, 1292.7]; // Fotografía, Video, Registro, Acerca, Contacto
// menú de filtros: "Proyectos  Todo" en (36, 164); las opciones se despliegan hacia abajo
const FILTER_TOP = 164;
const FILTER_STEP = 44;
const FOOT_NAV_TOP = [41, 88.2, 135.5, 185]; // Foto, Video, Registro, Acerca

// ---------- idiomas ----------

/*
  Script que corre ANTES de React: así los cuadros ya reflejan la descarga del JavaScript
  de la página. Cuando React arranca, sigue desde donde se quedó (window.__ld).
*/
const BOOT = `(function(){
  var d = window.__ld = { t0: performance.now(), at: [null,null,null,null], react: false, done: 0, n: 1 };
  try { if (localStorage.getItem('${LS_INVERTIDO}') === '1') document.querySelector('[data-ld-frame]').classList.add('${s.invertido}'); } catch (e) {}
  var POP = ${POP}, GAP = ${MIN_GAP};
  var canvas = document.querySelector('[data-ld-canvas]');
  var stage = document.querySelector('[data-ld-stage]');
  var sq = document.querySelectorAll('[data-ld-sq]');
  var bar = document.querySelector('.bar-el');
  function fit(){
    var k = Math.min(canvas.clientWidth / ${W}, canvas.clientHeight / ${ALTO_MIN}), alto = canvas.clientHeight / k;
    stage.style.transform = 'translateX(' + (canvas.clientWidth - ${W} * k) / 2 + 'px) scale(' + k + ')'; stage.style.visibility = 'visible';
    if (bar) bar.style.top = (alto - 51) / 2 + 'px';
  }
  fit(); window.addEventListener('resize', fit);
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

// Descarga un archivo e informa el avance en bytes (0..1)

export default function Landing() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fixedRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  // dos fotos lado a lado, cada una con dos capas para el cross fade: [izq0, izq1, der0, der1]
  const photoRefs = useRef<(HTMLImageElement | null)[]>([
    null,
    null,
    null,
    null,
  ]);
  const scaleRef = useRef(1);
  const scrollRef = useRef(0); // scroll actual en px del lienzo
  const fitRef = useRef<() => void>(() => {});
  const [filtro, setFiltro] = useState<Categoria | "todo">("todo");
  const [settled, setSettled] = useState(false);
  // solo anima cuando la ventana es horizontal (en vertical se ve LandingVertical)
  const activo = useMedia(VERTICAL) === false;
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [idioma, setIdioma] = useState<Idioma>("es");
  const [invertido, setInvertido] = useState(false);
  const tx = TEXTOS[idioma];

  // Lo que el visitante eligió la vez pasada (si nunca eligió idioma, se usa el de su navegador)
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
  useEffect(() => {
    document.documentElement.lang = idioma;
  }, [idioma]);
  const cambiarIdioma = (i: Idioma) => {
    setIdioma(i);
    guardar(LS_IDIOMA, i);
  };
  const invertir = () => {
    setInvertido((v) => {
      guardar(LS_INVERTIDO, v ? "0" : "1");
      return !v;
    });
  };
  // Texto que entra con un fade cada vez que cambia el idioma
  const T_ = (str: string) => (
    <span key={idioma} className={s.t}>
      {str}
    </span>
  );
  const menuRef = useRef<HTMLDivElement>(null);

  const visibles = useMemo(
    () =>
      filtro === "todo"
        ? SESIONES
        : SESIONES.filter((x) => x.categoria === filtro),
    [filtro],
  );
  const visiblesRef = useRef(visibles);
  const altoRef = useRef(1080); // alto visible del lienzo en unidades de 1440
  const endNow = () =>
    scrollEndFor(visiblesRef.current.length, altoRef.current);
  useEffect(() => {
    visiblesRef.current = visibles;
  });
  // Solo salen en el menú las categorías que ya tienen sesiones
  const filtrosUsables = FILTROS.filter(
    (f) => f.id === "todo" || SESIONES.some((x) => x.categoria === f.id),
  );

  // ---------- escala + scroll ----------
  useEffect(() => {
    const frame = frameRef.current!;
    const canvas = canvasRef.current!;
    const stage = stageRef.current!;
    const spacer = spacerRef.current!;
    let raf = 0;

    const apply = () => {
      raf = 0;
      const end = endNow();
      const S = clamp(frame.scrollTop / scaleRef.current, 0, end);
      scrollRef.current = S;
      const page = -Math.max(0, S - (end - FOOT_H)); // al final suben header, foto y talón
      listRef.current!.style.transform = `translateY(${-S}px)`;
      fixedRef.current!.style.transform = `translateY(${page}px)`;
      footRef.current!.style.transform = `translateY(${page}px)`;
    };
    const q = (sel: string) => stage.querySelector<HTMLElement>(sel)!;
    const fit = () => {
      if (!canvas.clientWidth) return; // escondida (ventana vertical)
      const k = Math.min(
        canvas.clientWidth / W,
        canvas.clientHeight / ALTO_MIN,
      );
      scaleRef.current = k;
      stage.style.transform = `translateX(${(canvas.clientWidth - W * k) / 2}px) scale(${k})`;
      stage.style.visibility = "visible";
      // acomoda lo que depende del alto (en 16:9 alto = 1080 y todo queda como el diseño)
      const alto = canvas.clientHeight / k;
      altoRef.current = alto;
      stage.style.height = `${alto}px`;
      fixedRef.current!.style.height = `${alto}px`;
      footRef.current!.style.top = `${alto}px`;
      const f = fotosPara(alto);
      const photo = q(".photo-el");
      photo.style.left = `${f.left}px`;
      photo.style.width = `${f.width}px`;
      photo.style.height = `${f.height}px`;
      // el menú de arriba se recorre con las fotos
      const dx = Math.min(NAV_MAX_DX, Math.max(0, f.left - FOTOS.minLeft));
      stage
        .querySelectorAll<HTMLElement>(".navitem-el")
        .forEach((el, i) => (el.style.left = `${NAV_X[i] + dx}px`));
      // los títulos que le estorbarían a las fotos se hacen de dos renglones
      listRef.current!.style.setProperty(
        "--titulo-max",
        `${f.left - 36 - 30}px`,
      );
      // la carga siempre al centro
      q(".bar-el").style.top = `${(alto - 51) / 2}px`;
      q(".word-el").style.top = `${(alto - 51) / 2 - 1.5}px`;
      spacer.style.height = `${endNow() * k}px`;
      frame.scrollTop = scrollRef.current * k; // al cambiar el tamaño, se queda en el mismo punto
      apply();
    };
    fitRef.current = fit;
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    frame.scrollTop = 0;
    fit();
    window.addEventListener("resize", fit);
    frame.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", fit);
      frame.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Al cambiar de filtro cambia el largo de la lista: regresa arriba
  useEffect(() => {
    scrollRef.current = 0;
    if (frameRef.current) frameRef.current.scrollTop = 0;
    fitRef.current();
  }, [visibles.length]);

  // El menú se cierra al hacer clic afuera o con Esc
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

  // ---------- foto: portadas que van pasando ----------
  const slide = useRef<SlideState>({
    front: 0,
    current: "",
    index: 0,
    hover: false,
  });
  // muestra las dos fotos de una sesión (cross fade); mientras no haya portada2 se repite la portada
  const showPhoto = useCallback((ses: Sesion) => {
    const st = slide.current;
    const src = ses.portada;
    if (src === st.current) return;
    st.current = src;
    const b = 1 - st.front;
    const backs = [photoRefs.current[b]!, photoRefs.current[2 + b]!];
    const fronts = [
      photoRefs.current[st.front]!,
      photoRefs.current[2 + st.front]!,
    ];
    const srcs = [src, ses.portada2 ?? src];
    backs.forEach((back, i) => {
      // la capa de atrás se esconde al instante (sin transición) antes de cambiarle la foto
      back.style.transition = "none";
      back.style.opacity = "0";
      void back.offsetWidth;
      back.style.transition = "";
      back.src = srcs[i];
    });
    const reveal = () => {
      if (st.current !== src) return; // ya se pidió otra
      backs.forEach((back, i) => {
        back.style.zIndex = "2";
        fronts[i].style.zIndex = "1";
        back.style.opacity = "1";
      });
      st.front = b;
    };
    Promise.all(backs.map((x) => x.decode().catch(() => {}))).then(reveal);
  }, []);
  const scheduleNext = useCallback(() => {
    const st = slide.current;
    const loop = () => {
      clearTimeout(st.timer);
      st.timer = setTimeout(() => {
        if (st.hover) return;
        const list = visiblesRef.current;
        if (!list.length) return;
        st.index = (st.index + 1) % list.length;
        showPhoto(list[st.index]);
        loop();
      }, SLIDE_EVERY * 1000);
    };
    loop();
  }, [showPhoto]);

  useEffect(() => {
    if (!settled) return;
    // precarga las demás portadas, una por una, para que cada cambio sea inmediato
    let cancelled = false;
    (async () => {
      for (const x of SESIONES) {
        for (const src of [x.portada, x.portada2]) {
          if (cancelled) return;
          if (!src) continue;
          const img = new Image();
          img.src = src;
          await img.decode().catch(() => {});
        }
      }
    })();
    scheduleNext();
    const st = slide.current;
    return () => {
      cancelled = true;
      clearTimeout(st.timer);
    };
  }, [settled, scheduleNext]);

  const onHoverSesion = (i: number) => {
    const st = slide.current;
    st.hover = true;
    st.index = i;
    clearTimeout(st.timer);
    showPhoto(visibles[i]);
  };
  const elegirFiltro = (id: Categoria | "todo") => {
    setMenuAbierto(false);
    if (id === filtro) return;
    setFiltro(id);
    // la foto pasa a la primera portada de esa categoría
    const lista =
      id === "todo" ? SESIONES : SESIONES.filter((x) => x.categoria === id);
    const st = slide.current;
    st.index = 0;
    if (lista.length) showPhoto(lista[0]);
    if (settled && !st.hover) scheduleNext();
  };
  const onLeaveLista = () => {
    slide.current.hover = false;
    if (settled) scheduleNext();
  };

  // ---------- animación de entrada ----------
  useEffect(() => {
    if (!activo) return;
    const stage = stageRef.current!;
    const frame = frameRef.current!;
    const q = (sel: string) => [...stage.querySelectorAll<HTMLElement>(sel)];
    const sq = q("[data-ld-sq]");
    const nav = q("[data-ld-nav]");
    const filters = q("[data-ld-filter]");
    const side = q("[data-ld-side]");
    const [bar] = q(".bar-el");
    const [word] = q(".word-el");
    const [logoText] = q(".logotext-el");
    const [logo] = q(".logo-el");
    const [lang] = q(".lang-el");
    const [photo] = q(".photo-el");
    let raf = 0;
    let cancelled = false;

    // primera portada
    const first = SESIONES[0].portada;
    slide.current.current = first;
    [0, 2].forEach((i) => {
      const img = photoRefs.current[i]!;
      img.src = i === 0 ? first : (SESIONES[0].portada2 ?? first);
      img.style.opacity = "1";
      img.style.zIndex = "2";
    });

    // Progreso real: el JS lo midió el script de arranque (3/4 de la barra);
    // la primera foto, las fuentes y la página completa son el último cuarto.
    const fresh = window.__ld && !window.__ld.react ? window.__ld : null;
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
      // barra -> "cuatrodos" al centro, y luego se desvanece
      const x = ease(seg(u, T.hold, T.fade));
      const o = 1 - ease(seg(u, C_OUT, T.out));
      bar.style.opacity = String(1 - x);
      word.style.opacity = String(x * o);
      // "cuatrodos" aparece en la esquina y pasa al rectángulo 4:1
      const li = easeOut(seg(u, C_IN, T.inLogo));
      const r = ease(seg(u, C_RECT, T.toRect));
      logoText.style.opacity = String(li * (1 - r));
      logo.style.opacity = String(r);
      // menú: izquierda -> derecha
      nav.forEach((el, i) => {
        const k = easeOut(seg(u, NAV0 + i * T.navStep, T.navDur));
        el.style.opacity = String(k);
        el.style.transform = `translateX(${(1 - k) * -14}px)`;
      });
      lang.style.opacity = String(
        easeOut(seg(u, NAV0 + 5 * T.navStep, T.navDur)),
      );
      // el menú ("Todo") aparece: fade in + drop down
      filters.forEach((el) => {
        const k = easeOut(seg(u, TODO0, T.sideDur));
        el.style.opacity = String(k);
        el.style.transform = `translateY(${(1 - k) * -16}px)`;
      });
      // lista: arriba -> abajo (fade in + drop down); las que no se ven entran con la última visible
      side.forEach((el, i) => {
        const j = Math.min(i, 13);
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
      if (u >= UNLOCK) frame.style.overflowY = "auto";
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(SETTLED + 1);
      const id = requestAnimationFrame(() => setSettled(true));
      return () => cancelAnimationFrame(id);
    }

    const at = boot.at;
    const t0 = boot.t0;
    let doneAt: number | null = null;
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
  }, [activo]);

  const irAContacto = (e: React.MouseEvent) => {
    e.preventDefault();
    const frame = frameRef.current!;
    frame.scrollTo({ top: frame.scrollHeight, behavior: "smooth" });
  };
  const noLink = (e: React.MouseEvent) => e.preventDefault();
  const txt = (...c: string[]) => [s.text, ...c].join(" ");

  return (
    <div
      ref={frameRef}
      className={`${s.frame} ${invertido ? s.invertido : ""}`}
      data-ld-frame
      suppressHydrationWarning
    >
      <div className={s.sticky}>
        <div ref={canvasRef} className={s.canvas} data-ld-canvas>
          <div
            ref={stageRef}
            className={`${s.stage} ${settled ? s.settled : ""}`}
            data-ld-stage
            suppressHydrationWarning
          >
            {/* filtros + lista de sesiones (scrollea) */}
            <div ref={listRef} className={s.list} onMouseLeave={onLeaveLista}>
              {/* menú de filtros: muestra el que está elegido; al darle clic se despliegan los demás */}
              <div ref={menuRef}>
                <p
                  className={txt(s.s28, s.bold)}
                  style={{ left: 36, top: FILTER_TOP }}
                  data-ld-filter
                >
                  {T_(tx.proyectos)}
                  <span className={s.menuAncla}>
                    <button
                      type="button"
                      className={`${s.menuBoton} ${s.hover}`}
                      aria-haspopup="listbox"
                      aria-expanded={menuAbierto}
                      onClick={() => setMenuAbierto((v) => !v)}
                    >
                      {/* las etiquetas se enciman para hacer cross fade al cambiar */}
                      {filtrosUsables.map((f) => (
                        <span
                          key={f.id}
                          className={s.menuEtiqueta}
                          style={{ opacity: f.id === filtro ? 1 : 0 }}
                          aria-hidden={f.id !== filtro}
                        >
                          {idioma === "en" ? f.en : f.label}
                        </span>
                      ))}
                    </button>
                    <span
                      className={`${s.menuOpciones} ${menuAbierto ? s.menuAbierto : ""}`}
                      role="listbox"
                      aria-hidden={!menuAbierto}
                    >
                      {filtrosUsables
                        .filter((f) => f.id !== filtro)
                        .map((f, k, arr) => (
                          <button
                            key={f.id}
                            type="button"
                            role="option"
                            aria-selected={false}
                            tabIndex={menuAbierto ? 0 : -1}
                            className={`${s.text} ${s.s28} ${s.menuOpcion} ${s.hover}`}
                            style={{
                              left: 0,
                              top: (k + 1) * FILTER_STEP,
                              // al abrir caen de arriba hacia abajo; al cerrar suben en orden inverso
                              transitionDelay: `${(menuAbierto ? k : arr.length - 1 - k) * 0.07}s`,
                            }}
                            onClick={() => elegirFiltro(f.id)}
                          >
                            {T_(idioma === "en" ? f.en : f.label)}
                          </button>
                        ))}
                    </span>
                  </span>
                </p>
              </div>
              {visibles.map((ses, i) => {
                const y = yDe(i);
                return (
                  <a
                    key={ses.titulo}
                    href="#"
                    className={`${s.session} ${s.hover} ${menuAbierto ? s.sessionAtenuada : ""}`}
                    onClick={noLink}
                    onMouseEnter={() => onHoverSesion(i)}
                  >
                    <span className={s.bloque} style={{ top: y - 1 }}>
                      <span className={txt(s.s45)} data-ld-side>
                        {ses.titulo}
                      </span>
                      <span className={txt(s.s28, s.sub)} data-ld-side>
                        {ses.por && (
                          <>
                            {T_(tx.por)} <b>{ses.por}</b>
                          </>
                        )}
                        <span className={s.year}>{ses.year}</span>
                      </span>
                    </span>
                  </a>
                );
              })}
            </div>

            {/* página fija: header + foto */}
            <div ref={fixedRef} className={s.fixed}>
              <div className={s.band} />
              <div className={`${s.photo} photo-el`}>
                {[0, 1].map((p) => (
                  <div key={p} className={s.photoPanel}>
                    {[0, 1].map((i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        ref={(el) => {
                          photoRefs.current[p * 2 + i] = el;
                        }}
                        className={s.photoLayer}
                        alt=""
                        width={1354}
                        height={1742}
                      />
                    ))}
                  </div>
                ))}
              </div>
              {/* el área del logo: con el cursor encima pasa a "cuatrodos" (ver CSS) */}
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
              {NAV_X.map((x, i) => {
                const contacto = i === NAV_X.length - 1;
                return (
                  <p
                    key={x}
                    className={txt(s.s28, s.bold, "navitem-el")}
                    style={{ left: x, top: 45 }}
                    data-ld-nav
                  >
                    <a
                      href={contacto ? "#contacto" : "#"}
                      className={s.hover}
                      onClick={contacto ? irAContacto : noLink}
                    >
                      {T_(tx.navHeader[i])}
                    </a>
                  </p>
                );
              })}
              {/* invierte los colores: fondo azul y texto crema */}
              <button
                type="button"
                className={`${s.lang} lang-el`}
                aria-label={tx.invertir}
                aria-pressed={invertido}
                title={tx.invertir}
                onClick={invertir}
              />
              <p
                className={txt(s.s17)}
                style={{ left: 1813.3, top: 67 }}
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
            </div>

            {/* talón */}
            <div ref={footRef} className={s.foot} id="contacto">
              {FOOT_NAV_TOP.map((top, i) => (
                <a
                  key={top}
                  href="#"
                  className={`${s.footNav} ${s.hover}`}
                  style={{ top }}
                  onClick={noLink}
                >
                  {T_(tx.nav[i])}
                </a>
              ))}
              <p className={s.footTitle} style={{ top: 41 }}>
                {T_(tx.contacto)}
              </p>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 86 }}
                href={CONTACTO.instagram.href}
                target="_blank"
                rel="noreferrer"
              >
                {CONTACTO.instagram.label}
              </a>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 117 }}
                href={CONTACTO.vimeo.href}
                target="_blank"
                rel="noreferrer"
              >
                {CONTACTO.vimeo.label}
              </a>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 174 }}
                href={CONTACTO.telefono.href}
                target="_blank"
                rel="noreferrer"
              >
                {CONTACTO.telefono.label}
              </a>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 205 }}
                href={CONTACTO.correo.href}
              >
                {CONTACTO.correo.label}
              </a>
              <p className={s.footCredit} style={{ top: 217 }}>
                {T_(tx.credito)}
              </p>
            </div>

            {/* carga: barra -> "cuatrodos" */}
            <p className={txt(s.s45, s.bold, s.word, "word-el")}>cuatrodos</p>
            <div
              className={`${s.bar} bar-el`}
              role="progressbar"
              aria-label={tx.cargando}
            >
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={s.sq}
                  style={{ left: i * 51 }}
                  data-ld-sq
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
