"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./Landing.module.css";
import {
  CIUDAD_DEFAULT,
  FILTROS,
  SESIONES,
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
  Página inicial de cuatrodos, versión de compu (opening_y_talón_pantalla_completa.pdf, diseño minimalista).
  Diseño de 1920 x 1080. Se escala por el ALTO de la ventana. Si la ventana no es 16:9, lo del centro
  (menú, foto y datos de la sesión) se queda al centro y lo de las orillas (logo, lista, esp/eng y el
  recuadro de colores) se recorre a las orillas. Ya no hay barras negras.
  1. Carga: 4 cuadros = barra de carga según lo que de verdad se descarga.
  2. Cross fade barra -> "cuatrodos" al centro.
  3. "cuatrodos" se desvanece del centro y aparece (fade in) en la esquina; ahí cross fade al rectángulo 4:1.
  4. Menú de arriba: fade in de izquierda a derecha.
  5. "Proyectos  Todo" aparece (fade in + drop down). "Todo" es un menú: al darle clic se despliegan las
     categorías hacia abajo; al elegir una se filtra la lista y el menú se vuelve a cerrar.
  6. Lista de sesiones: fade in + drop down de arriba hacia abajo; la foto aparece.
  7. Foto + datos (título, por, categoría, ciudad, año): si no tocas nada, van pasando las sesiones;
     al poner el cursor en una sesión, pasa a la suya.
  8. Scroll: el header y la foto se quedan quietos mientras pasa la lista. Al llegar al final,
     suben juntos y aparece el talón.
  9. Logo: con el cursor encima hace cross fade a "cuatrodos"; al quitarlo regresa al rectángulo.
  10. El recuadro de arriba a la derecha invierte los colores (fondo azul, texto crema).
  11. Esp/Eng cambia el idioma. Las dos opciones se recuerdan para la siguiente visita.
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
  SIDE0 + 6 * T.sideStep + T.sideDur,
  PHOTO0 + 1.4,
);

// ---------- lienzo (unidades del diseño de 1920 x 1080) ----------
const W = 1920;
const H = 1080;
const W_MIN = 1440; // ventanas más angostas que 4:3 se escalan por el ancho
const FOOT_H = 273;
// lista: "Proyectos  Todo" en y = 540; las sesiones desde y = 595, una cada 54
const FILTER_TOP = 540;
const FILTER_STEP = 44;
const LIST_TOP = 595;
const LIST_STEP = 54;
const LIST_BOTTOM = 1027; // la última sesión se detiene aquí (36 de margen abajo)
const yDe = (i: number) => LIST_TOP + i * LIST_STEP;
const scrollEndFor = (n: number, alto = H) =>
  Math.max(0, yDe(Math.max(0, n - 1)) - (LIST_BOTTOM + alto - H)) + FOOT_H;
// foto al centro: 601.9 -> 1318.1, de y = 113.5 a 1044 (misma proporción que las portadas)
const FOTO = { left: 601.9, top: 113.5, width: 716.2, height: 930.5 };
const FOOT_NAV_TOP = [42, 89.2, 137.6, 186]; // Foto, Video, Registro, Acerca
// lo del centro y lo de la derecha se recorren con estas variables (las pone fit)
const centro = (x: number) => `calc(${x}px + var(--dxc, 0px))`;
const derecha = (x: number) => `calc(${x}px + var(--dxr, 0px))`;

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
  function fit(){
    var cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw) return;
    var k = Math.min(ch / ${H}, cw / ${W_MIN}), sw = cw / k, alto = ch / k;
    stage.style.width = sw + 'px'; stage.style.height = alto + 'px';
    stage.style.setProperty('--sw', sw + 'px');
    stage.style.setProperty('--dxc', (sw - ${W}) / 2 + 'px');
    stage.style.setProperty('--dxr', (sw - ${W}) + 'px');
    stage.style.setProperty('--dy', (alto - ${H}) / 2 + 'px');
    stage.style.transform = 'scale(' + k + ')'; stage.style.visibility = 'visible';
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

export default function Landing() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fixedRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  // la foto tiene dos capas para el cross fade
  const photoRefs = useRef<(HTMLImageElement | null)[]>([null, null]);
  const scaleRef = useRef(1);
  const altoRef = useRef(H);
  const scrollRef = useRef(0); // scroll actual en unidades del diseño
  const fitRef = useRef<() => void>(() => {});
  const [filtro, setFiltro] = useState<Categoria | "todo">("todo");
  const [settled, setSettled] = useState(false);
  // solo anima cuando la ventana es horizontal (en vertical se ve LandingVertical)
  const activo = useMedia(VERTICAL) === false;
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [idioma, setIdioma] = useState<Idioma>("es");
  const [invertido, setInvertido] = useState(false);
  const [actual, setActual] = useState<Sesion>(SESIONES[0]); // la sesión de la foto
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
  const endNow = () =>
    scrollEndFor(visiblesRef.current.length, altoRef.current);
  useEffect(() => {
    visiblesRef.current = visibles;
  });
  // Solo salen en el menú las categorías que ya tienen sesiones
  const filtrosUsables = FILTROS.filter(
    (f) => f.id === "todo" || SESIONES.some((x) => x.categoria === f.id),
  );
  const nombreCategoria = (c?: Categoria) => {
    const f = FILTROS.find((x) => x.id === c);
    return f ? (idioma === "en" ? f.en : f.label) : "";
  };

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
    const fit = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (!cw) return; // escondida (ventana vertical)
      // se escala por el alto; lo que sobra a los lados lo absorben las orillas
      const k = Math.min(ch / H, cw / W_MIN);
      const sw = cw / k;
      const alto = ch / k;
      scaleRef.current = k;
      altoRef.current = alto;
      stage.style.width = `${sw}px`;
      stage.style.height = `${alto}px`;
      stage.style.setProperty("--sw", `${sw}px`);
      stage.style.setProperty("--dxc", `${(sw - W) / 2}px`);
      stage.style.setProperty("--dxr", `${sw - W}px`);
      stage.style.setProperty("--dy", `${(alto - H) / 2}px`);
      stage.style.transform = `scale(${k})`;
      stage.style.visibility = "visible";
      footRef.current!.style.top = `${alto}px`;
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
  // cross fade a la portada de una sesión; los datos de al lado cambian con ella
  const showPhoto = useCallback((ses: Sesion) => {
    const st = slide.current;
    const src = ses.portada;
    if (src === st.current) return;
    st.current = src;
    const back = photoRefs.current[1 - st.front]!;
    const front = photoRefs.current[st.front]!;
    // la capa de atrás se esconde al instante (sin transición) antes de cambiarle la foto
    back.style.transition = "none";
    back.style.opacity = "0";
    void back.offsetWidth;
    back.style.transition = "";
    back.src = src;
    const reveal = () => {
      if (st.current !== src) return; // ya se pidió otra
      back.style.zIndex = "2";
      front.style.zIndex = "1";
      back.style.opacity = "1";
      st.front = 1 - st.front;
      setActual(ses);
    };
    back.decode().then(reveal, reveal);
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
    const [info] = q(".info-el");
    let raf = 0;
    let cancelled = false;

    // primera portada
    const first = SESIONES[0].portada;
    slide.current.current = first;
    const img0 = photoRefs.current[0]!;
    img0.src = first;
    img0.style.opacity = "1";
    img0.style.zIndex = "2";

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
        easeOut(seg(u, NAV0 + 6 * T.navStep, T.navDur)),
      );
      // "Proyectos  Todo": fade in + drop down
      filters.forEach((el) => {
        const k = easeOut(seg(u, TODO0, T.sideDur));
        el.style.opacity = String(k);
        el.style.transform = `translateY(${(1 - k) * -16}px)`;
      });
      // lista: arriba -> abajo (fade in + drop down); las que no se ven entran con la última visible
      side.forEach((el, i) => {
        const j = Math.min(i, 9);
        const k = easeOut(seg(u, SIDE0 + j * 0.08, T.sideDur));
        el.style.opacity = String(k);
        el.style.transform = `translateY(${(1 - k) * -16}px)`;
      });
      const f = easeOut(seg(u, PHOTO0, 1.4));
      photo.style.opacity = String(f);
      photo.style.transform = `translateY(${(1 - f) * -10}px)`;
      info.style.opacity = String(easeOut(seg(u, PHOTO0 + 0.4, 1.2)));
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
  // si se llega con /#contacto (p. ej. desde Acerca), al terminar la entrada baja al talón
  useEffect(() => {
    if (!settled || window.location.hash !== "#contacto") return;
    const frame = frameRef.current!;
    frame.scrollTo({ top: frame.scrollHeight, behavior: "smooth" });
  }, [settled]);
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
              {/* "Proyectos  Todo": "Todo" es el menú de filtros; al darle clic se despliegan los demás */}
              <div ref={menuRef}>
                <p
                  className={txt(s.s28)}
                  style={{ left: 36, top: FILTER_TOP }}
                  data-ld-filter
                >
                  <b>{T_(tx.proyectos)}</b>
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
              {visibles.map((ses, i) => (
                <a
                  key={ses.titulo}
                  href="#"
                  className={`${s.session} ${s.hover} ${menuAbierto ? s.sessionAtenuada : ""}`}
                  onClick={noLink}
                  onMouseEnter={() => onHoverSesion(i)}
                >
                  <span
                    className={txt(s.s28)}
                    style={{ left: 36, top: yDe(i) }}
                    data-ld-side
                  >
                    {ses.titulo}
                  </span>
                </a>
              ))}
            </div>

            {/* página fija: header + foto + datos */}
            <div ref={fixedRef} className={s.fixed}>
              <div className={s.band} />
              <div className={`${s.photo} photo-el`}>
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
              <div className={`${s.info} info-el`}>
                <div key={actual.titulo} className={s.infoCambio}>
                  <p className={s.infoTitulo}>{actual.titulo}</p>
                  {actual.por && (
                    <p className={s.infoPor}>
                      {T_(tx.por)} {actual.por}
                    </p>
                  )}
                  <p className={s.infoDato}>
                    {nombreCategoria(actual.categoria)}
                  </p>
                  <p className={s.infoDato}>
                    {actual.ciudad ?? CIUDAD_DEFAULT}
                  </p>
                  <p className={s.infoDato}>{actual.year}</p>
                </div>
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

              {/* menú de arriba: al centro, del ancho de la foto */}
              <nav className={s.nav} style={{ left: centro(FOTO.left) }}>
                {tx.navHeader.map((label, i) => {
                  const contacto = i === tx.navHeader.length - 1;
                  return (
                    <span key={i} className={s.navItem} data-ld-nav>
                      <a
                        href={
                          contacto
                            ? "#contacto"
                            : i === 1
                              ? "/video"
                              : i === 3
                                ? "/acerca"
                                : "#"
                        }
                        className={s.hover}
                        onClick={
                          contacto
                            ? irAContacto
                            : i === 1 || i === 3
                              ? undefined
                              : noLink
                        }
                      >
                        {T_(label)}
                      </a>
                    </span>
                  );
                })}
              </nav>

              {/* a la derecha: Esp/Eng y el recuadro que invierte los colores */}
              <p
                className={txt(s.s28)}
                style={{ left: derecha(1742.6), top: 45.5 }}
                data-ld-nav
              >
                <button
                  type="button"
                  className={`${s.idioma} ${idioma === "es" ? "" : s.idiomaApagado}`}
                  aria-pressed={idioma === "es"}
                  lang="es"
                  onClick={() => cambiarIdioma("es")}
                >
                  Esp
                </button>
                /
                <button
                  type="button"
                  className={`${s.idioma} ${idioma === "en" ? "" : s.idiomaApagado}`}
                  aria-pressed={idioma === "en"}
                  lang="en"
                  onClick={() => cambiarIdioma("en")}
                >
                  Eng
                </button>
              </p>
              <button
                type="button"
                className={`${s.lang} lang-el`}
                style={{ left: derecha(1852) }}
                aria-label={tx.invertir}
                aria-pressed={invertido}
                title={tx.invertir}
                onClick={invertir}
              />
            </div>

            {/* talón */}
            <div ref={footRef} className={s.foot} id="contacto">
              {FOOT_NAV_TOP.map((top, i) => (
                <a
                  key={top}
                  href={i === 1 ? "/video" : i === 3 ? "/acerca" : "#"}
                  className={`${s.footNav} ${s.hover}`}
                  style={{ top }}
                  onClick={i === 1 || i === 3 ? undefined : noLink}
                >
                  {T_(tx.nav[i])}
                </a>
              ))}
              <p className={s.footTitle} style={{ top: 42 }}>
                {T_(tx.contacto)}
              </p>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 87 }}
                href={CONTACTO.instagram.href}
                target="_blank"
                rel="noreferrer"
              >
                {CONTACTO.instagram.label}
              </a>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 118 }}
                href={CONTACTO.vimeo.href}
                target="_blank"
                rel="noreferrer"
              >
                {CONTACTO.vimeo.label}
              </a>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 175 }}
                href={CONTACTO.telefono.href}
                target="_blank"
                rel="noreferrer"
              >
                {CONTACTO.telefono.label}
              </a>
              <a
                className={`${s.footInfo} ${s.hover}`}
                style={{ top: 206 }}
                href={CONTACTO.correo.href}
              >
                {CONTACTO.correo.label}
              </a>
            </div>

            {/* carga: barra -> "cuatrodos", siempre al centro */}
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
