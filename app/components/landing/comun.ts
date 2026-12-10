import { useEffect, useState } from "react";

/*
  Cosas que comparten la página inicial horizontal (Landing) y la vertical (LandingVertical).
*/

export const POP = 0.45; // lo que tarda en aparecer cada cuadro

export const MIN_GAP = 0.45; // mínimo entre cuadros, para que con internet rápido no salgan de golpe

export const T = {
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

export const SLIDE_EVERY = 4.5; // segundos entre portadas cuando no tocas nada

export const FONTS = [
  "/fonts/AlteHaasGrotesk/AlteHaasGrotesk-Regular.woff2",
  "/fonts/AlteHaasGrotesk/AlteHaasGrotesk-Bold.woff2",
];

export type Idioma = "es" | "en";

export const TEXTOS = {
  es: {
    nav: ["Fotografía", "Video", "Registro", "Acerca", "Contacto"], // menú del talón
    navHeader: ["Fotografía", "Video", "Registro", "Acerca", "Contacto"], // menú de arriba (horizontal)
    proyectos: "Proyectos",
    por: "por",
    contacto: "Contacto",
    credito: "Diseño por Rodolfo y Mariano",
    invertir: "Invertir colores",
    cargando: "Cargando",
    inicio: "cuatrodos, ir al inicio",
    // página de contacto
    trabajemos: "Trabajemos juntos",
    nombre: "Nombre",
    correo: "Correo Electrónico",
    telefono: "Teléfono",
    mensaje: "Mensaje",
    enviar: "Enviar",
  },
  en: {
    nav: ["Photography", "Video", "Registro", "About", "Contact"], // "Registro" no se traduce (es nombre del proyecto)
    navHeader: ["Photography", "Video", "Registro", "About", "Contact"],
    proyectos: "Projects",
    por: "by",
    contacto: "Contact",
    credito: "Design by Rodolfo and Mariano",
    invertir: "Invert colors",
    cargando: "Loading",
    inicio: "cuatrodos, back to top",
    trabajemos: "Let’s work together",
    nombre: "Name",
    correo: "Email",
    telefono: "Phone",
    mensaje: "Message",
    enviar: "Send",
  },
} as const;

// la página en la que estás sale subrayada en el menú (igual en todas las páginas)
export const SUBRAYADO = {
  textDecoration: "underline",
  textUnderlineOffset: 6,
  textDecorationThickness: 1.5,
} as const;

export const LS_IDIOMA = "cd-idioma";

export const LS_INVERTIDO = "cd-invertido";

// La animación de entrada (barra -> "cuatrodos" -> rectángulo) solo se ve la primera vez
// que entras al sitio; si regresas a Fotografía desde otra página ya no se repite.
export const SS_INTRO = "cd-intro-vista";
export const introVista = () => {
  try {
    return sessionStorage.getItem(SS_INTRO) === "1";
  } catch {
    return false;
  }
};
export const marcarIntroVista = () => {
  try {
    sessionStorage.setItem(SS_INTRO, "1");
  } catch {}
};

export const leer = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

export const guardar = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

export const CONTACTO = {
  instagram: {
    label: "Instagram: @cuatro__dos",
    corto: "Ig: @cuatro__dos", // celular
    href: "https://instagram.com/cuatro__dos",
  },
  vimeo: {
    label: "Vimeo: cuatrodos",
    href: "https://vimeo.com/user261701365",
  },
  telefono: { label: "+52 664 438 3753", href: "https://wa.me/526644383753" }, // abre WhatsApp
  correo: {
    label: "rodolfo@cuatrodos.casa",
    href: "mailto:rodolfo@cuatrodos.casa",
  },
};

export type BootState = {
  t0: number;
  at: (number | null)[];
  react: boolean;
  done: number;
  n: number;
};

declare global {
  interface Window {
    __ld?: BootState;
    __lv?: BootState;
  }
}

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const ease = (x: number) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

export const seg = (t: number, a: number, d: number) => clamp((t - a) / d);

export async function fetchWithProgress(
  url: string,
  onFrac: (f: number) => void,
) {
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

export type SlideState = {
  front: number;
  current: string;
  index: number;
  hover: boolean;
  timer?: ReturnType<typeof setTimeout>;
};

/*
  Celular / ventana vertical (más alta que ancha) -> página vertical (3:4 dentro de 9:16).
  Ventana horizontal -> página horizontal (4:3 dentro de 16:9).
  Las dos se renderizan; el CSS esconde la que no toca y cada una solo anima si está activa.
*/
export const VERTICAL = "(orientation: portrait)";
export function useMedia(query: string) {
  const [coincide, setCoincide] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const f = () => setCoincide(mq.matches);
    const id = requestAnimationFrame(f);
    mq.addEventListener("change", f);
    return () => {
      cancelAnimationFrame(id);
      mq.removeEventListener("change", f);
    };
  }, [query]);
  return coincide;
}
