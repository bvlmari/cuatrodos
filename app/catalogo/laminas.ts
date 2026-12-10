/*
  Reglas del generador para acomodar fotos en láminas (sacadas de los proyectos que ya
  estaban hechos):
  - cada foto se recorta al centro a 3:4 (vertical), 4:3 (horizontal) o 16:9 (horizontal larga)
  - "sola": una foto, en tamaño grande, mediano o chico
  - "pegadas": dos fotos del mismo alto, lado a lado, con 5 de separación (color del fondo)
  - "grande y chica": la segunda más chica (74%), separada y un poco más abajo (Concord)
  Las medidas son del diseño de 1920 x 1080; cada lámina se centra sola en su recuadro.
*/
import type { FotoGen, FotoLamina, Formato, LaminaGen, Tamano } from "./tipos";

export const PROP: Record<Formato, number> = {
  "3:4": 3 / 4,
  "4:3": 4 / 3,
  "16:9": 16 / 9,
};
export const FORMATOS: Formato[] = ["3:4", "4:3", "16:9"];
export const TAMANOS: { id: Tamano; label: string }[] = [
  { id: "g", label: "Grande" },
  { id: "m", label: "Mediana" },
  { id: "c", label: "Chica" },
];

const ANCHO_MAX = 1232; // ancho útil del recuadro de las fotos
const SOLA_ALTO: Record<Formato, Record<Tamano, number>> = {
  "3:4": { g: 850, m: 773.3, c: 640 },
  "4:3": { g: 924, m: 774.75, c: 660 },
  "16:9": { g: 693, m: 581, c: 495 },
};
const PEGADAS_ANCHO: Record<Tamano, number> = { g: 1162, m: 1000, c: 840 };
const PEGADAS_ALTO_MAX: Record<Tamano, number> = { g: 850, m: 775, c: 660 };
const GC_ALTO: Record<Tamano, number> = { g: 773.5, m: 680, c: 600 };
const GC_CHICA = 575.6 / 773.5; // la chica mide 74% de la grande
const GC_ESPACIO = 128.2;
const GC_BAJA = 66.2 / 773.5;
const PEGADAS_LINEA = 5;

// formato que le toca a una foto según su tamaño original
export const formatoDe = (ancho: number, alto: number): Formato => {
  const r = ancho / alto;
  return r >= 1.6 ? "16:9" : r > 1.02 ? "4:3" : "3:4";
};

const r1 = (n: number) => Math.round(n * 10) / 10;

export function geometria(l: LaminaGen): FotoLamina[] {
  const [a, b] = l.fotos;
  if (!a) return [];
  if (l.tipo === "sola" || !b) {
    const h = SOLA_ALTO[a.formato][l.tamano];
    const w = Math.min(ANCHO_MAX, h * PROP[a.formato]);
    return [{ src: a.src, x: 0, y: 0, w: r1(w), h: r1(w / PROP[a.formato]) }];
  }
  const pa = PROP[a.formato];
  const pb = PROP[b.formato];
  if (l.tipo === "pegadas") {
    const h = Math.min(
      PEGADAS_ALTO_MAX[l.tamano],
      (PEGADAS_ANCHO[l.tamano] - PEGADAS_LINEA) / (pa + pb),
    );
    return [
      { src: a.src, x: 0, y: 0, w: r1(h * pa), h: r1(h) },
      {
        src: b.src,
        x: r1(h * pa + PEGADAS_LINEA),
        y: 0,
        w: r1(h * pb),
        h: r1(h),
      },
    ];
  }
  // grande y chica
  let H = GC_ALTO[l.tamano];
  const total = (x: number) => x * pa + GC_ESPACIO + x * GC_CHICA * pb;
  if (total(H) > ANCHO_MAX) H = (ANCHO_MAX - GC_ESPACIO) / (pa + GC_CHICA * pb);
  const hc = H * GC_CHICA;
  return [
    { src: a.src, x: 0, y: 0, w: r1(H * pa), h: r1(H) },
    {
      src: b.src,
      x: r1(H * pa + GC_ESPACIO),
      y: r1(H * GC_BAJA),
      w: r1(hc * pb),
      h: r1(hc),
    },
  ];
}

// Acomodo automático: dos verticales seguidas van pegadas; las demás, solas, alternando tamaños
export function autoAcomodar(fotos: FotoGen[]): LaminaGen[] {
  const res: LaminaGen[] = [];
  const ciclo: Tamano[] = ["g", "m", "c"];
  let k = 0;
  for (let i = 0; i < fotos.length; i++) {
    const f = fotos[i];
    const sig = fotos[i + 1];
    if (f.formato === "3:4" && sig?.formato === "3:4") {
      res.push({ tipo: "pegadas", tamano: "g", fotos: [f, sig] });
      i++;
    } else if (f.formato === "3:4") {
      res.push({ tipo: "sola", tamano: "g", fotos: [f] });
    } else {
      res.push({ tipo: "sola", tamano: ciclo[k++ % ciclo.length], fotos: [f] });
    }
  }
  return res;
}

// Para editar un proyecto hecho a mano: adivina cómo se armó cada lámina
export function desdeLaminas(laminas: FotoLamina[][]): LaminaGen[] {
  const tamanoMasCercano = (formato: Formato, h: number): Tamano =>
    (["g", "m", "c"] as Tamano[]).reduce((m, t) =>
      Math.abs(SOLA_ALTO[formato][t] - h) < Math.abs(SOLA_ALTO[formato][m] - h)
        ? t
        : m,
    );
  return laminas
    .filter((l) => l.length)
    .map((l) => {
      const fotos = l
        .slice(0, 2)
        .map((f): FotoGen => ({
          src: f.src,
          formato: formatoDe(f.w, f.h),
          ancho: f.w,
          alto: f.h,
        }));
      if (l.length === 1)
        return {
          tipo: "sola",
          tamano: tamanoMasCercano(fotos[0].formato, l[0].h),
          fotos,
        };
      const juntas =
        Math.abs(l[0].y - l[1].y) < 1 && Math.abs(l[0].h - l[1].h) < 1;
      return { tipo: juntas ? "pegadas" : "grande-chica", tamano: "g", fotos };
    });
}
