"use client";

import { useEffect, useRef } from "react";
import styles from "./Intro.module.css";

/*
  Intro de cuatrodos (versión horizontal).
  1. Carga: 4 cuadros = barra de carga. Cada cuadro es 25% de lo que de verdad se descargó.
  2. Cross fade barra -> "cuatrodos".
  3. Cross fade "cuatrodos" -> barra.
  4. La barra se encoge y baja al pie; entran "Estamos en Obra" y el subtítulo.
*/

// Tiempos en segundos
const POP = 0.35; // lo que tarda en aparecer cada cuadro
const MIN_GAP = 0.35; // mínimo entre cuadros, para que con internet rápido no salgan de golpe
const T = { hold: 0.5, fade: 0.9, word: 1.6, move: 1.3, text: 1.0 };
// Cuánto baja la barra/"cuatrodos" hasta su lugar al pie, en cada formato
const FOOT_H = { x: 0.5, y: 490.5 };
const FOOT_V = { x: 1.5, y: 491.5 };

const FONT_URL = "/fonts/AlteHaasGrotesk/AlteHaasGrotesk-Bold.woff2";

/*
  Script que corre ANTES de que cargue React: así los cuadros ya reflejan la descarga
  del propio JavaScript de la página (que es lo más pesado). Cuando React arranca, toma
  el control desde donde se quedó (window.__cd).
*/
const BOOT = `(function(){
  var d = window.__cd = { t0: performance.now(), at: [null,null,null,null], react: false, done: 0, n: 1 };
  var POP = ${POP}, GAP = ${MIN_GAP};
  var canvas = document.querySelector('[data-cd-canvas]');
  var stage = document.querySelector('[data-cd-stage]');
  var sq = document.querySelectorAll('[data-cd-sq]');
  function fit(){ stage.style.transform = 'scale(' + canvas.clientWidth / stage.offsetWidth + ')'; stage.style.visibility = 'visible'; }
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
    __cd?: BootState;
  }
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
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

type IntroProps = {
  /** Archivos pesados que la barra debe esperar (imágenes, videos). */
  assets?: string[];
  onDone?: () => void;
};

export default function Intro({ assets = [], onDone }: IntroProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const sqRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);

  // Escala el lienzo (1440x1080 o 1080x1440) al tamaño del área crema (lo demás queda negro)
  useEffect(() => {
    const fit = () => {
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      if (!canvas || !stage) return;
      stage.style.transform = `scale(${canvas.clientWidth / stage.offsetWidth})`;
      stage.style.visibility = "visible";
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const sq = sqRefs.current;
    const bar = barRef.current!;
    const word = wordRef.current!;
    const title = titleRef.current!;
    const sub = subRef.current!;
    let raf = 0;
    let cancelled = false;

    // ---------- Progreso real de descarga ----------
    // El JavaScript (medido por el script de arranque) vale 3/4 de la barra;
    // la fuente, la página completa y los archivos extra valen el último cuarto.
    const boot: BootState = window.__cd ?? {
      t0: performance.now(),
      at: [null, null, null, null],
      react: false,
      done: 1,
      n: 1,
    };
    boot.react = true;
    const units = assets.length + 2; // fuente + página completa + archivos extra
    const fracs = new Array(units).fill(0);
    // Si React ya está corriendo, su JavaScript ya terminó de bajar
    const progress = () =>
      0.75 + (0.25 * fracs.reduce((a, b) => a + b, 0)) / units;
    const finish = (i: number) => () => (fracs[i] = 1);

    fetchWithProgress(FONT_URL, (f) => (fracs[0] = f))
      .then(() => document.fonts.load('700 45px "Alte Haas Grotesk"'))
      .then(finish(0), finish(0));

    if (document.readyState === "complete") fracs[1] = 1;
    else window.addEventListener("load", finish(1), { once: true });

    assets.forEach((url, k) => {
      const i = k + 2;
      fetchWithProgress(url, (f) => (fracs[i] = f)).then(finish(i), finish(i));
    });

    // ---------- Dibujo ----------
    const drawLoading = (now: number, at: (number | null)[]) => {
      sq.forEach((el, i) => {
        if (!el) return;
        const a = at[i];
        el.style.transform = `scaleX(${a == null ? 0 : easeOut((now - a) / POP)})`;
      });
    };

    const fadeEnd = T.hold + T.fade;
    const moveStart = fadeEnd + T.word; // "cuatrodos" se queda un rato al centro
    const moveEnd = moveStart + T.move;
    const backStart = moveEnd + 0.2; // ya abajo, regresa a la barra
    const outroLength = Math.max(backStart + T.fade, moveStart + 0.75 + T.text);

    const portrait = window.matchMedia("(orientation: portrait)");
    const drawOutro = (t: number) => {
      sq.forEach((el) => el && (el.style.transform = "none"));

      // barra -> "cuatrodos" al centro; ya abajo, "cuatrodos" -> barra (cross fades)
      const x = ease(seg(t, T.hold, T.fade)) - ease(seg(t, backStart, T.fade));
      bar.style.opacity = String(1 - x);
      word.style.opacity = String(x);

      // "cuatrodos" (y la barra detrás) se encoge y baja a su lugar al pie
      const FOOT = portrait.matches ? FOOT_V : FOOT_H;
      const m = ease(seg(t, moveStart, T.move));
      const move = `translate(${m * FOOT.x}px, ${m * FOOT.y}px) scale(${1 - m * 0.5})`;
      bar.style.transform = move;
      word.style.transform = move;

      // entran título y subtítulo
      const a = easeOut(seg(t, moveStart + 0.55, T.text));
      const b = easeOut(seg(t, moveStart + 0.75, T.text));
      title.style.opacity = String(a);
      title.style.transform = `translateY(${(1 - a) * 18}px)`;
      sub.style.opacity = String(b);
      sub.style.transform = `translateY(${(1 - b) * 14}px)`;
    };

    // Si la persona pidió menos movimiento, se muestra directo el final
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawOutro(outroLength);
      onDone?.();
      return;
    }

    const at = boot.at;
    const t0 = boot.t0;
    let doneAt: number | null = null;

    const frame = () => {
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
        drawLoading(now, at);
      } else {
        if (doneAt == null) doneAt = now;
        drawOutro(now - doneAt);
        if (now - doneAt > outroLength) {
          onDone?.();
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.frame}>
      <div ref={canvasRef} className={styles.canvas} data-cd-canvas>
        <div
          ref={stageRef}
          className={styles.stage}
          data-cd-stage
          suppressHydrationWarning
        >
          <p ref={wordRef} className={`${styles.text} ${styles.word}`}>
            cuatrodos
          </p>
          <h1 ref={titleRef} className={`${styles.text} ${styles.title}`}>
            Estamos en Obra
          </h1>
          <p ref={subRef} className={`${styles.text} ${styles.sub}`}>
            Regresa pronto para ver avances
          </p>
          <div
            ref={barRef}
            className={styles.bar}
            role="progressbar"
            aria-label="Cargando"
          >
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                ref={(el) => {
                  sqRefs.current[i] = el;
                }}
                className={styles.sq}
                style={{ left: i * 51 }}
                data-cd-sq
                suppressHydrationWarning
              />
            ))}
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
    </div>
  );
}
