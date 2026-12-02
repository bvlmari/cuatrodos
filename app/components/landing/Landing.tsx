"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./Landing.module.css";
import { FILTROS, SESIONES, topOf, type Categoria } from "./sesiones";

/*
  Página inicial nueva de cuatrodos (opening_y_talón.pdf).
  1. Carga: 4 cuadros = barra de carga según lo que de verdad se descarga.
  2. Cross fade barra -> "cuatrodos" al centro.
  3. "cuatrodos" se desvanece del centro y aparece (fade in) en la esquina; ahí cross fade al rectángulo 4:1.
  4. Menú de arriba: fade in de izquierda a derecha.
  5. "Todo" aparece (fade in + drop down). Es un menú: al darle clic se despliegan las categorías
     hacia abajo; al elegir una se filtra la lista y el menú se vuelve a cerrar.
  6. Lista de sesiones: fade in + drop down de arriba hacia abajo; la foto aparece.
  7. Foto: si no tocas nada, van pasando las portadas; al poner el cursor en una sesión, pasa a la suya.
  8. Scroll: el header y la foto se quedan quietos mientras pasa la lista. Al llegar al final,
     suben juntos y aparece el talón.
  9. Logo: con el cursor encima hace cross fade a "cuatrodos"; al quitarlo regresa al rectángulo.
  10. El recuadro de arriba a la derecha invierte los colores (fondo azul, texto crema).
  11. esp/eng cambia el idioma. Las dos opciones se recuerdan para la siguiente visita.
*/

// ---------- tiempos (segundos) ----------
const POP = 0.45; // lo que tarda en aparecer cada cuadro
const MIN_GAP = 0.45; // mínimo entre cuadros, para que con internet rápido no salgan de golpe
const T = {
  hold: 0.6,
  fade: 1.1, // barra -> "cuatrodos"
  word: 1.5, // "cuatrodos" se queda al centro
  out: 0.9, // se desvanece del centro...
  inDelay: 0.35,
  inLogo: 1.0, // ...y aparece en la esquina
  logoHold: 0.8,
  toRect: 1.1, // "cuatrodos" -> rectángulo
  navStep: 0.16,
  navDur: 0.8,
  sideStep: 0.16,
  sideDur: 0.8,
};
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
const SLIDE_EVERY = 4.5; // segundos entre portadas cuando no tocas nada
// el cross fade entre portadas dura 1.4 s (".photoLayer" en el CSS)

// ---------- scroll (en px del lienzo de 1440x1080) ----------
const FOOT_H = 273;
// alto = alto visible del lienzo (1080 en 16:9; menos en ventanas más anchas, ver "pantallas")
const scrollEndFor = (n: number, alto = 1080) =>
  Math.max(0, topOf(Math.max(0, n - 1)) - (alto - 460)) + FOOT_H;

// ---------- pantallas que no son 16:9 ----------
/*
  En 16:9 (o más angosta) todo es exactamente el diseño: lienzo 4:3.
  En ventanas más anchas que 16:9 (p. ej. el navegador sin pantalla completa) las franjas negras
  se quedan en 240 de cada 1920 (12.5% por lado) y el lienzo queda más chaparro (ver el CSS).
  La foto entonces se ancla abajo a la derecha con 37 de margen y llega arriba hasta la línea de "Todo":
  cuadrada mientras quepa sin chocar con la lista; si hay más alto, va regresando a 677 x 871.
*/
const FOTO = { top: 171.8, right: 1403, margen: 36.8, ancho: 677, alto: 871.2 };
const FOTO_MAX_ANCHO = 740; // la lista llega hasta x = 620; así siempre queda aire entre la lista y la foto
function fotoPara(altoLienzo: number) {
  const h = Math.min(FOTO.alto, altoLienzo - FOTO.top - FOTO.margen);
  const w =
    h <= FOTO_MAX_ANCHO
      ? h
      : FOTO_MAX_ANCHO -
        ((h - FOTO_MAX_ANCHO) * (FOTO_MAX_ANCHO - FOTO.ancho)) /
          (FOTO.alto - FOTO_MAX_ANCHO);
  return { left: FOTO.right - w, top: FOTO.top, width: w, height: h };
}

// ---------- contenido ----------
const FONTS = [
  "/fonts/AlteHaasGrotesk/AlteHaasGrotesk-Regular.woff2",
  "/fonts/AlteHaasGrotesk/AlteHaasGrotesk-Bold.woff2",
];
const NAV_X = [348.5, 518.6, 677.2, 863.4, 1034.2]; // Foto, Video, Registro, Acerca, Contacto
// menú de filtros: el botón en (35, 163) y las opciones se despliegan hacia abajo
const FILTER_TOP = 163;
const FILTER_STEP = 44;
const FOOT_NAV_TOP = [41, 88.2, 135.5, 185]; // Foto, Video, Registro, Acerca

// ---------- idiomas ----------
type Idioma = "es" | "en";
const TEXTOS = {
  es: {
    nav: ["Foto", "Video", "Registro", "Acerca", "Contacto"],
    por: "por",
    contacto: "Contacto",
    credito: "Diseño por Rodolfo y Mariano",
    invertir: "Invertir colores",
    cargando: "Cargando",
    inicio: "cuatrodos, ir al inicio",
  },
  en: {
    nav: ["Photo", "Video", "Registro", "About", "Contact"], // "Registro" no se traduce (es nombre del proyecto)
    por: "by",
    contacto: "Contact",
    credito: "Design by Rodolfo and Mariano",
    invertir: "Invert colors",
    cargando: "Loading",
    inicio: "cuatrodos, back to top",
  },
} as const;
const LS_IDIOMA = "cd-idioma";
const LS_INVERTIDO = "cd-invertido";
const leer = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const guardar = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const CONTACTO = {
  instagram: {
    label: "ig: @cuatro__dos",
    href: "https://instagram.com/cuatro__dos",
  },
  vimeo: { label: "vimeo: cuatrodos", href: "https://vimeo.com/cuatrodos" },
  telefono: { label: "+52 664 438 3753", href: "https://wa.me/526644383753" }, // abre WhatsApp
  correo: {
    label: "rodolfo@cuatrodos.casa",
    href: "mailto:rodolfo@cuatrodos.casa",
  },
};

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
    var k = canvas.clientWidth / 1440, alto = Math.min(1080, canvas.clientHeight / k);
    stage.style.transform = 'scale(' + k + ')'; stage.style.visibility = 'visible';
    if (bar) bar.style.top = (515 + (alto - 1080) / 2) + 'px';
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

type BootState = {
  t0: number;
  at: (number | null)[];
  react: boolean;
  done: number;
  n: number;
};
declare global {
  interface Window {
    __ld?: BootState;
  }
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const seg = (t: number, a: number, d: number) => clamp((t - a) / d);

// Descarga un archivo e informa el avance en bytes (0..1)
async function fetchWithProgress(url: string, onFrac: (f: number) => void) {
  const r = await fetch(url);
  const len = Number(r.headers.get("content-length")) || 0;
  if (!r.body || !len) {
    await r.blob();
    return;
  }
  const reader = r.body.getReader();
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    got += value.length;
    onFrac(got / len);
  }
}

type SlideState = {
  front: number;
  current: string;
  index: number;
  hover: boolean;
  timer?: ReturnType<typeof setTimeout>;
};

export default function Landing() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fixedRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const photoRefs = useRef<(HTMLImageElement | null)[]>([null, null]);
  const scaleRef = useRef(1);
  const scrollRef = useRef(0); // scroll actual en px del lienzo
  const fitRef = useRef<() => void>(() => {});
  const [filtro, setFiltro] = useState<Categoria | "todo">("todo");
  const [settled, setSettled] = useState(false);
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
      const k = canvas.clientWidth / 1440;
      scaleRef.current = k;
      stage.style.transform = `scale(${k})`;
      stage.style.visibility = "visible";
      // acomoda lo que depende del alto (en 16:9 alto = 1080 y todo queda como el diseño)
      const alto = Math.min(1080, canvas.clientHeight / k);
      altoRef.current = alto;
      stage.style.height = `${alto}px`;
      fixedRef.current!.style.height = `${alto}px`;
      footRef.current!.style.top = `${alto}px`;
      const f = fotoPara(alto);
      const photo = q(".photo-el");
      photo.style.left = `${f.left}px`;
      photo.style.top = `${f.top}px`;
      photo.style.width = `${f.width}px`;
      photo.style.height = `${f.height}px`;
      const dy = (alto - 1080) / 2; // la carga siempre al centro
      q(".bar-el").style.top = `${515 + dy}px`;
      q(".word-el").style.top = `${513.5 + dy}px`;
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
  const showPhoto = useCallback((src: string) => {
    const st = slide.current;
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
        showPhoto(list[st.index].portada);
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
    showPhoto(visibles[i].portada);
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
    if (lista.length) showPhoto(lista[0].portada);
    if (settled && !st.hover) scheduleNext();
  };
  const onLeaveLista = () => {
    slide.current.hover = false;
    if (settled) scheduleNext();
  };

  // ---------- animación de entrada ----------
  useEffect(() => {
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
  }, []);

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
                  className={txt(s.s28)}
                  style={{ left: 35, top: FILTER_TOP }}
                  data-ld-filter
                >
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
                </p>
                <div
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
                          left: 35,
                          top: FILTER_TOP + (k + 1) * FILTER_STEP,
                          // al abrir caen de arriba hacia abajo; al cerrar suben en orden inverso
                          transitionDelay: `${(menuAbierto ? k : arr.length - 1 - k) * 0.07}s`,
                        }}
                        onClick={() => elegirFiltro(f.id)}
                      >
                        {T_(idioma === "en" ? f.en : f.label)}
                      </button>
                    ))}
                </div>
              </div>
              {visibles.map((ses, i) => {
                const y = topOf(i);
                return (
                  <a
                    key={ses.titulo}
                    href="#"
                    className={`${s.session} ${s.hover} ${menuAbierto ? s.sessionAtenuada : ""}`}
                    onClick={noLink}
                    onMouseEnter={() => onHoverSesion(i)}
                  >
                    <span
                      className={txt(s.s45)}
                      style={{ left: 36, top: y - 1 }}
                      data-ld-side
                    >
                      {ses.titulo}
                    </span>
                    <span
                      className={txt(s.s28, s.sub)}
                      style={{ left: 36, top: y + 50.6 }}
                      data-ld-side
                    >
                      {ses.por && (
                        <>
                          {T_(tx.por)} <b>{ses.por}</b>
                        </>
                      )}
                      <span className={s.year}>{ses.year}</span>
                    </span>
                  </a>
                );
              })}
            </div>

            {/* página fija: header + foto */}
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
                    className={txt(s.s28)}
                    style={{ left: x, top: 54 }}
                    data-ld-nav
                  >
                    <a
                      href={contacto ? "#contacto" : "#"}
                      className={s.hover}
                      onClick={contacto ? irAContacto : noLink}
                    >
                      {T_(tx.nav[i])}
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
                style={{ left: 1332.3, top: 66 }}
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
