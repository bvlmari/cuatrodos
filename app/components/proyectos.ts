/*
  Páginas de proyecto (/proyectos/<slug>). Cada una es una serie de "láminas" que se
  recorren de lado (como en OBRA_CONCORD.pdf): cada lámina acomoda 1 o 2 fotos en el
  área de la izquierda del diseño de 1920 x 1080 (de x = 36 a 1269); a la derecha, fijos,
  los datos de la sesión.
  Las medidas de cada foto (x, y, ancho, alto) vienen del PDF.
*/

type Foto = { src: string; x: number; y: number; w: number; h: number };
export type Proyecto = {
  slug: string;
  titulo: string; // tiene que ser igual al de sesiones.ts (de ahí salen por, categoría, etc.)
  laminas: Foto[][];
};

const f = (
  slug: string,
  n: number,
  x: number,
  y: number,
  w: number,
  h: number,
) => ({
  src: `/media/proyectos/${slug}/${String(n).padStart(2, "0")}.jpg`,
  x,
  y,
  w,
  h,
});

export const PROYECTOS: Proyecto[] = [
  {
    slug: "concord-obra",
    titulo: "Concord Obra",
    laminas: [
      [f("concord-obra", 1, 36, 119.5, 1232, 924.5)],
      [
        f("concord-obra", 2, 36, 192, 580, 773.5),
        f("concord-obra", 3, 744.2, 258.2, 431.6, 575.6),
      ],
      [f("concord-obra", 4, 36, 115, 1232.1, 929)],
      [f("concord-obra", 5, 144, 293, 1033, 581)],
      [f("concord-obra", 6, 139.5, 196.9, 1033, 773.2)],
      [
        f("concord-obra", 7, 82.1, 167.2, 578.4, 773.3),
        f("concord-obra", 8, 660.5, 167.2, 578.5, 773.3),
      ],
      [f("concord-obra", 9, 362, 196.9, 580, 773.2)],
    ],
  },
];
