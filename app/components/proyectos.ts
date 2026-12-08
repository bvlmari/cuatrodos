/*
  Páginas de proyecto (/proyectos/<slug>). Cada una es una serie de "láminas" que se
  recorren de lado (como en OBRA_CONCORD.pdf): cada lámina acomoda 1 o 2 fotos en el
  área de la izquierda del diseño de 1920 x 1080 (de x = 36 a 1269); a la derecha, fijos,
  los datos de la sesión.
  Concord Obra viene de OBRA_CONCORD.pdf; los demás los armé con las fotos de cada carpeta
  de FOTOS PORTADAS: dos verticales juntas por lámina (a veces del mismo alto y pegadas, a
  veces una grande y una chica), las horizontales solas cambiando de tamaño.
  Cada lámina se centra sola en su recuadro, así que aquí solo importan los tamaños y la
  posición de una foto respecto a la otra. Debajo de cada proyecto está qué archivo
  original es cada número.
*/

// Números encima de cada foto (semitransparentes) para identificarlas al editar.
// Cuando ya quede todo, cámbialo a false y desaparecen.
export const MOSTRAR_NUMEROS = true;

type Foto = {
  src: string;
  n: number;
  x: number;
  y: number;
  w: number;
  h: number;
};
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
  n, // el número de la foto (el nombre del archivo: 01.jpg, 02.jpg...)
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
  {
    slug: "mirador-salsipuedes",
    titulo: "Mirador Salsipuedes",
    // carpeta: 1 MIRADOR SALSIPUEDES
    laminas: [
      [f("mirador-salsipuedes", 1, 0, 0, 637.5, 850)],
      [f("mirador-salsipuedes", 2, 0, 0, 1232, 924.0)],
      [f("mirador-salsipuedes", 3, 0, 0, 1033, 774.8)],
      [f("mirador-salsipuedes", 4, 0, 0, 637.5, 850)],
      [f("mirador-salsipuedes", 5, 0, 0, 880, 660.0)],
      [f("mirador-salsipuedes", 6, 0, 0, 1232, 924.0)],
      [f("mirador-salsipuedes", 7, 0, 0, 637.5, 850)],
      [f("mirador-salsipuedes", 8, 0, 0, 1033, 774.8)],
    ],
    // números:
    //   01 = MIRADOR SALSIPUEDES.jpg
    //   02 = MIRADOR 29-12-2025-2.jpg
    //   03 = MIRADOR 29-12-2025-3.jpg
    //   04 = MIRADOR 29-12-2025-4.jpg
    //   05 = MIRADOR 29-12-2025-5.jpg
    //   06 = MIRADOR 29-12-2025-7.jpg
    //   07 = MIRADOR 29-12-2025-10.jpg
    //   08 = MIRADOR 29-12-2025-12.jpg
  },
  {
    slug: "roma-estudio",
    titulo: "R.o.m.a Estudio",
    // carpeta: 2 ROMA ESTUDIO
    laminas: [
      [f("roma-estudio", 1, 0, 0, 566.5, 850)],
      [f("roma-estudio", 2, 0, 0, 1232, 821.1)],
      [f("roma-estudio", 3, 0, 0, 1033, 688.5)],
      [f("roma-estudio", 4, 0, 0, 566.5, 850)],
      [f("roma-estudio", 5, 0, 0, 880, 586.5)],
      [f("roma-estudio", 6, 0, 0, 1232, 821.1)],
      [f("roma-estudio", 7, 0, 0, 1033, 688.5)],
      [f("roma-estudio", 8, 0, 0, 880, 586.5)],
      [f("roma-estudio", 9, 0, 0, 1232, 821.1)],
      [
        f("roma-estudio", 10, 0, 0, 515.4, 773.3),
        f("roma-estudio", 11, 515.4, 0, 515.4, 773.3),
      ],
      [f("roma-estudio", 12, 0, 0, 1033, 688.5)],
    ],
    // números:
    //   01 = ROMA ESTUDIO.jpg
    //   02 = valle-2.jpg
    //   03 = valle-4.jpg
    //   04 = valle-7.jpg
    //   05 = valle-10.jpg
    //   06 = valle-14.jpg
    //   07 = valle-23.jpg
    //   08 = valle-25.jpg
    //   09 = valle-28.jpg
    //   10 = valle-30.jpg
    //   11 = valle-36.jpg
    //   12 = valle-40.jpg
  },
  {
    slug: "proceso-obra-dyca",
    titulo: "Proceso de Obra DYCA",
    // carpeta: 3 PROCESOS DE OBRA DYCA
    laminas: [
      [f("proceso-obra-dyca", 1, 0, 0, 566.5, 850)],
      [f("proceso-obra-dyca", 2, 0, 0, 1232, 821.1)],
      [f("proceso-obra-dyca", 3, 0, 0, 1033, 688.5)],
      [f("proceso-obra-dyca", 4, 0, 0, 880, 586.5)],
      [f("proceso-obra-dyca", 5, 0, 0, 1232, 821.1)],
      [
        f("proceso-obra-dyca", 6, 0, 0, 515.4, 773.3),
        f("proceso-obra-dyca", 7, 515.4, 0, 515.4, 773.3),
      ],
      [f("proceso-obra-dyca", 8, 0, 0, 1033, 688.5)],
    ],
    // números:
    //   01 = PROCESO OBRA DYCA.jpg
    //   02 = valle-8.jpg
    //   03 = valle-17.jpg
    //   04 = valle-20.jpg
    //   05 = valle-24.jpg
    //   06 = valle-26.jpg
    //   07 = valle-30.jpg
    //   08 = valle-39.jpg
  },
  {
    slug: "cineteca-nacional-de-mexico",
    titulo: "Cineteca Nacional de México",
    // carpeta: 4 CINETECA NACIONAL DE MÉXICO
    laminas: [
      [f("cineteca-nacional-de-mexico", 1, 0, 0, 566.5, 850)],
      [f("cineteca-nacional-de-mexico", 2, 0, 0, 1232, 821.1)],
      [f("cineteca-nacional-de-mexico", 3, 0, 0, 1033, 688.5)],
      [f("cineteca-nacional-de-mexico", 4, 0, 0, 880, 586.5)],
      [f("cineteca-nacional-de-mexico", 5, 0, 0, 1232, 821.1)],
      [f("cineteca-nacional-de-mexico", 6, 0, 0, 1033, 688.5)],
      [f("cineteca-nacional-de-mexico", 7, 0, 0, 880, 586.5)],
    ],
    // números:
    //   01 = CINETECA NACIONAL DE MÉXICO.jpg
    //   02 = NACIONAL.jpg
    //   03 = NACIONAL-6.jpg
    //   04 = NACIONAL-14.jpg
    //   05 = NACIONAL-15.jpg
    //   06 = NACIONAL-18.jpg
    //   07 = NACIONAL-20.jpg
  },
  {
    slug: "cineteca-nacional-chapultepec",
    titulo: "Cineteca Nacional Chapultepec",
    // carpeta: 5 CINETECA NACIONAL CHAPULTEPEC
    laminas: [
      [f("cineteca-nacional-chapultepec", 1, 0, 0, 566.5, 850)],
      [f("cineteca-nacional-chapultepec", 2, 0, 0, 1232, 821.1)],
      [f("cineteca-nacional-chapultepec", 3, 0, 0, 1033, 688.5)],
      [f("cineteca-nacional-chapultepec", 4, 0, 0, 880, 586.5)],
      [f("cineteca-nacional-chapultepec", 5, 0, 0, 1232, 821.1)],
      [f("cineteca-nacional-chapultepec", 6, 0, 0, 566.5, 850)],
      [f("cineteca-nacional-chapultepec", 7, 0, 0, 1033, 688.5)],
      [f("cineteca-nacional-chapultepec", 8, 0, 0, 880, 586.5)],
      [f("cineteca-nacional-chapultepec", 9, 0, 0, 1232, 821.1)],
    ],
    // números:
    //   01 = CINETECA NACIONAL CHAPULTEPEC.jpg
    //   02 = CHAPULTEPECEDITADAS-2.jpg
    //   03 = CHAPULTEPECEDITADAS-9.jpg
    //   04 = CHAPULTEPECEDITADAS-11.jpg
    //   05 = CHAPULTEPECEDITADAS-12.jpg
    //   06 = CHAPULTEPECEDITADAS-21.jpg
    //   07 = CHAPULTEPECEDITADAS-31.jpg
    //   08 = CHAPULTEPECEDITADAS-33.jpg
    //   09 = CHAPULTEPECEDITADAS-36.jpg
  },
  {
    slug: "francis-calete",
    titulo: "Francis Calete",
    // carpeta: 6 FRANCIS CALETE
    laminas: [
      [f("francis-calete", 1, 0, 0, 566.5, 850)],
      [f("francis-calete", 2, 0, 0, 1232, 821.1)],
      [f("francis-calete", 3, 0, 0, 1033, 688.5)],
      [f("francis-calete", 4, 0, 0, 566.5, 850)],
      [f("francis-calete", 5, 0, 0, 880, 586.5)],
      [f("francis-calete", 6, 0, 0, 1232, 821.1)],
      [
        f("francis-calete", 7, 0, 0, 515.4, 773.3),
        f("francis-calete", 8, 515.4, 0, 515.4, 773.3),
      ],
      [f("francis-calete", 9, 0, 0, 1033, 688.5)],
      [f("francis-calete", 10, 0, 0, 566.5, 850)],
      [f("francis-calete", 11, 0, 0, 880, 586.5)],
    ],
    // números:
    //   01 = FRANCIS.jpg
    //   02 = FRANCIS-2.jpg
    //   03 = FRANCIS-3.jpg
    //   04 = FRANCIS-11.jpg
    //   05 = FRANCIS-27.jpg
    //   06 = FRANCIS-29.jpg
    //   07 = FRANCIS-33.jpg
    //   08 = FRANCIS-40.jpg
    //   09 = FRANCIS-46.jpg
    //   10 = FRANCIS-47.jpg
    //   11 = FRANCIS-48.jpg
  },
  {
    slug: "deportivo-abejas",
    titulo: "Deportivo “Abejas”",
    // carpeta: 7 DEPORTIVO ABEJAS
    laminas: [
      [
        f("deportivo-abejas", 1, 0, 0, 580.0, 773.3),
        f("deportivo-abejas", 2, 580.0, 0, 515.4, 773.3),
      ],
      [f("deportivo-abejas", 3, 0, 0, 1232, 821.1)],
      [f("deportivo-abejas", 4, 0, 0, 1033, 774.2)],
      [f("deportivo-abejas", 5, 0, 0, 880, 586.5)],
      [
        f("deportivo-abejas", 6, 0, 0, 515.5, 773.5),
        f("deportivo-abejas", 7, 643.7, 66.2, 383.6, 575.6),
      ],
      [f("deportivo-abejas", 8, 0, 0, 1232, 821.1)],
      [f("deportivo-abejas", 9, 0, 0, 1033, 688.5)],
      [f("deportivo-abejas", 10, 0, 0, 880, 586.5)],
      [f("deportivo-abejas", 11, 0, 0, 1232, 821.1)],
      [f("deportivo-abejas", 12, 0, 0, 1033, 688.5)],
      [f("deportivo-abejas", 13, 0, 0, 880, 586.5)],
      [f("deportivo-abejas", 14, 0, 0, 1232, 821.1)],
    ],
    // números:
    //   01 = DEPORTIVO ABEJAS.jpg
    //   02 = PASILLO.jpg
    //   03 = CERRO 1.jpg
    //   04 = CERRO DE LAS ABEJAS drone-2.jpg
    //   05 = CERRO DE LAS ABEJAS-14.jpg
    //   06 = CERRO DE LAS ABEJAS-16.jpg
    //   07 = CERRO DE LAS ABEJAS-22.jpg
    //   08 = CERRO DE LAS ABEJAS-26.jpg
    //   09 = CERRO DE LAS ABEJAS-31.jpg
    //   10 = CERRO DE LAS ABEJAS-36.jpg
    //   11 = CERRO DE LAS ABEJAS-41.jpg
    //   12 = CERRO DE LAS ABEJAS-42.jpg
    //   13 = CERRO DE LAS ABEJAS-51.jpg
    //   14 = CERRO DE LAS ABEJAS-55.jpg
  },
  {
    slug: "arquitectura-fermentada",
    titulo: "Arquitectura Fermentada",
    // carpeta: 8 ARQUITECTURA FERMENTADA
    laminas: [
      [f("arquitectura-fermentada", 1, 0, 0, 566.5, 850)],
      [f("arquitectura-fermentada", 2, 0, 0, 1232, 821.1)],
      [f("arquitectura-fermentada", 3, 0, 0, 1033, 688.5)],
      [f("arquitectura-fermentada", 4, 0, 0, 880, 586.5)],
      [f("arquitectura-fermentada", 5, 0, 0, 566.5, 850)],
      [f("arquitectura-fermentada", 6, 0, 0, 1232, 821.1)],
      [f("arquitectura-fermentada", 7, 0, 0, 1033, 688.5)],
      [f("arquitectura-fermentada", 8, 0, 0, 566.5, 850)],
      [f("arquitectura-fermentada", 9, 0, 0, 880, 586.5)],
      [f("arquitectura-fermentada", 10, 0, 0, 566.5, 850)],
      [f("arquitectura-fermentada", 11, 0, 0, 1232, 821.1)],
      [f("arquitectura-fermentada", 12, 0, 0, 1033, 688.5)],
      [f("arquitectura-fermentada", 13, 0, 0, 880, 586.5)],
      [f("arquitectura-fermentada", 14, 0, 0, 1232, 821.1)],
      [f("arquitectura-fermentada", 15, 0, 0, 1033, 688.5)],
    ],
    // números:
    //   01 = ARQUITECTURA FERMENTADA.jpg
    //   02 = ARQUITECTURA FERMENTADA-3.jpg
    //   03 = ARQUITECTURA FERMENTADA-4.jpg
    //   04 = ARQUITECTURA FERMENTADA-8.jpg
    //   05 = ARQUITECTURA FERMENTADA-11.jpg
    //   06 = ARQUITECTURA FERMENTADA-13.jpg
    //   07 = ARQUITECTURA FERMENTADA-14.jpg
    //   08 = ARQUITECTURA FERMENTADA-15.jpg
    //   09 = ARQUITECTURA FERMENTADA-23.jpg
    //   10 = ARQUITECTURA FERMENTADA-26.jpg
    //   11 = ARQUITECTURA FERMENTADA-28.jpg
    //   12 = ARQUITECTURA FERMENTADA-30.jpg
    //   13 = ARQUITECTURA FERMENTADA-35.jpg
    //   14 = ARQUITECTURA FERMENTADA-37.jpg
    //   15 = ARQUITECTURA FERMENTADA-42.jpg
  },
  {
    slug: "burger-crib",
    titulo: "Burger Crib",
    // carpeta: 9 BURGER CRIB
    laminas: [
      [f("burger-crib", 1, 0, 0, 637.5, 850)],
      [f("burger-crib", 2, 0, 0, 1232, 821.1)],
      [
        f("burger-crib", 3, 0, 0, 515.4, 773.3),
        f("burger-crib", 4, 515.4, 0, 515.4, 773.3),
      ],
      [f("burger-crib", 5, 0, 0, 1033, 688.5)],
      [f("burger-crib", 6, 0, 0, 880, 660.0)],
      [
        f("burger-crib", 7, 0, 0, 580.1, 773.5),
        f("burger-crib", 8, 708.3, 66.2, 383.6, 575.6),
      ],
    ],
    // números:
    //   01 = BURGER CRIB.jpg
    //   02 = BURGER CRIB-2.jpg
    //   03 = BURGER CRIB-7.jpg
    //   04 = BURGER CRIB-11.jpg
    //   05 = BURGER CRIB-12.jpg
    //   06 = BURGER CRIB-20.jpg
    //   07 = BURGER CRIB-30.jpg
    //   08 = BURGER CRIB-34.jpg
  },
  {
    slug: "el-mayab",
    titulo: "El Mayab",
    // carpeta: 10 EL MAYAB
    laminas: [
      [f("el-mayab", 1, 0, 0, 637.5, 850)],
      [f("el-mayab", 2, 0, 0, 1232, 821.1)],
      [f("el-mayab", 3, 0, 0, 1033, 688.5)],
      [f("el-mayab", 4, 0, 0, 566.5, 850)],
      [f("el-mayab", 5, 0, 0, 880, 586.5)],
      [f("el-mayab", 6, 0, 0, 566.5, 850)],
      [f("el-mayab", 7, 0, 0, 1232, 821.1)],
      [f("el-mayab", 8, 0, 0, 1033, 688.5)],
      [f("el-mayab", 9, 0, 0, 566.5, 850)],
      [f("el-mayab", 10, 0, 0, 880, 586.5)],
      [f("el-mayab", 11, 0, 0, 1232, 821.1)],
      [f("el-mayab", 12, 0, 0, 1033, 688.5)],
    ],
    // números:
    //   01 = EL MAYAB.jpg
    //   02 = MAYAB EDITADAS-6.jpg
    //   03 = MAYAB EDITADAS-8.jpg
    //   04 = MAYAB EDITADAS-9.jpg
    //   05 = MAYAB EDITADAS-13.jpg
    //   06 = MAYAB EDITADAS-20.jpg
    //   07 = MAYAB EDITADAS-24.jpg
    //   08 = MAYAB EDITADAS-27.jpg
    //   09 = MAYAB EDITADAS-28.jpg
    //   10 = MAYAB EDITADAS-30.jpg
    //   11 = MAYAB EDITADAS-36.jpg
    //   12 = MAYAB EDITADAS-39.jpg
  },
  {
    slug: "quapsula",
    titulo: "Quápsula",
    // carpeta: 11 QUAPSULA
    laminas: [
      [
        f("quapsula", 1, 0, 0, 580.0, 773.3),
        f("quapsula", 2, 580.0, 0, 580.0, 773.3),
      ],
      [
        f("quapsula", 3, 0, 0, 580.1, 773.5),
        f("quapsula", 4, 708.3, 66.2, 431.7, 575.6),
      ],
      [f("quapsula", 5, 0, 0, 1232, 924.0)],
      [
        f("quapsula", 6, 0, 0, 580.0, 773.3),
        f("quapsula", 7, 580.0, 0, 580.0, 773.3),
      ],
      [f("quapsula", 8, 0, 0, 637.5, 850)],
      [f("quapsula", 9, 0, 0, 1033, 774.8)],
      [f("quapsula", 10, 0, 0, 880, 660.0)],
      [f("quapsula", 11, 0, 0, 1232, 924.0)],
    ],
    // números:
    //   01 = QUÁPSULA.jpg
    //   02 = QUAPSULA EDITADAS-2.jpg
    //   03 = QUAPSULA EDITADAS-7.jpg
    //   04 = QUAPSULA EDITADAS-10.jpg
    //   05 = QUAPSULA EDITADAS-11.jpg
    //   06 = QUAPSULA EDITADAS-14.jpg
    //   07 = QUAPSULA EDITADAS-19.jpg
    //   08 = QUAPSULA EDITADAS-32.jpg
    //   09 = QUAPSULA EDITADAS-38.jpg
    //   10 = QUAPSULA EDITADAS-39.jpg
    //   11 = QUAPSULA EDITADAS-43.jpg
  },
  {
    slug: "cria",
    titulo: "CRIA",
    // carpeta: 12 CRIA
    laminas: [
      [f("cria", 1, 0, 0, 566.5, 850)],
      [f("cria", 2, 0, 0, 1232, 821.1)],
      [f("cria", 3, 0, 0, 515.4, 773.3), f("cria", 4, 515.4, 0, 515.4, 773.3)],
      [f("cria", 5, 0, 0, 1033, 688.5)],
      [f("cria", 6, 0, 0, 566.5, 850)],
      [f("cria", 7, 0, 0, 880, 586.5)],
      [f("cria", 8, 0, 0, 566.5, 850)],
      [f("cria", 9, 0, 0, 1232, 821.1)],
      [f("cria", 10, 0, 0, 566.5, 850)],
      [f("cria", 11, 0, 0, 1033, 688.5)],
      [f("cria", 12, 0, 0, 566.5, 850)],
    ],
    // números:
    //   01 = CRIA.jpg
    //   02 = CRIA MAYO 26-3.jpg
    //   03 = CRIA MAYO 26-7.jpg
    //   04 = CRIA MAYO 26-8.jpg
    //   05 = CRIA MAYO 26-10.jpg
    //   06 = CRIA MAYO 26-13.jpg
    //   07 = CRIA MAYO 26-21.jpg
    //   08 = CRIA MAYO 26-24.jpg
    //   09 = CRIA MAYO 26-32.jpg
    //   10 = CRIA MAYO 26-36.jpg
    //   11 = CRIA MAYO 26-40.jpg
    //   12 = CRIA MAYO 26-42.jpg
  },
  {
    slug: "sala-phelts",
    titulo: "Sala Phelts",
    // carpeta: 13 SALA PHELTS
    laminas: [
      [
        f("sala-phelts", 1, 0, 0, 580.0, 773.3),
        f("sala-phelts", 2, 580.0, 0, 580.0, 773.3),
      ],
      [
        f("sala-phelts", 3, 0, 0, 580.1, 773.5),
        f("sala-phelts", 4, 708.3, 66.2, 431.7, 575.6),
      ],
      [f("sala-phelts", 5, 0, 0, 637.5, 850)],
      [f("sala-phelts", 6, 0, 0, 1232, 924.0)],
      [
        f("sala-phelts", 7, 0, 0, 580.0, 773.3),
        f("sala-phelts", 8, 580.0, 0, 580.0, 773.3),
      ],
    ],
    // números:
    //   01 = SALA PHELTS.jpg
    //   02 = CORREGIDAS-14.jpg
    //   03 = REMODELACION SALA-14.jpg
    //   04 = CORREGIDAS-18.jpg
    //   05 = CORREGIDAS-19.jpg
    //   06 = CORREGIDAS-22.jpg
    //   07 = CORREGIDAS-27.jpg
    //   08 = REMODELACION SALA-41.jpg
  },
  {
    slug: "casa-de-las-ideas",
    titulo: "Casa de las Ideas",
    // carpeta: 14 CASA DE LAS IDEAS
    laminas: [
      [f("casa-de-las-ideas", 1, 0, 0, 637.5, 850)],
      [f("casa-de-las-ideas", 2, 0, 0, 1232, 924.0)],
      [
        f("casa-de-las-ideas", 3, 0, 0, 580.0, 773.3),
        f("casa-de-las-ideas", 4, 580.0, 0, 580.0, 773.3),
      ],
      [f("casa-de-las-ideas", 5, 0, 0, 1033, 774.8)],
      [
        f("casa-de-las-ideas", 6, 0, 0, 580.1, 773.5),
        f("casa-de-las-ideas", 7, 708.3, 66.2, 431.7, 575.6),
      ],
      [f("casa-de-las-ideas", 8, 0, 0, 637.5, 850)],
      [f("casa-de-las-ideas", 9, 0, 0, 880, 660.0)],
    ],
    // números:
    //   01 = CASA DE LAS IDEAS.jpg
    //   02 = CDLIR-3.jpg
    //   03 = CDLIR-4.jpg
    //   04 = CDLIR-10.jpg
    //   05 = CDLIR-13.jpg
    //   06 = CDLIR-15.jpg
    //   07 = CDLIR-16.jpg
    //   08 = CDLIR-18.jpg
    //   09 = CDLIR-19.jpg
  },
  {
    slug: "parque-xicotencatl",
    titulo: "Parque Xicoténcatl",
    // carpeta: 15 PARQUE XICOTÉNCATL
    laminas: [
      [
        f("parque-xicotencatl", 1, 0, 0, 580.0, 773.3),
        f("parque-xicotencatl", 2, 580.0, 0, 580.0, 773.3),
      ],
      [
        f("parque-xicotencatl", 3, 0, 0, 580.1, 773.5),
        f("parque-xicotencatl", 4, 708.3, 66.2, 431.7, 575.6),
      ],
      [f("parque-xicotencatl", 5, 0, 0, 1232, 821.1)],
      [
        f("parque-xicotencatl", 6, 0, 0, 580.0, 773.3),
        f("parque-xicotencatl", 7, 580.0, 0, 580.0, 773.3),
      ],
      [
        f("parque-xicotencatl", 8, 0, 0, 580.1, 773.5),
        f("parque-xicotencatl", 9, 708.3, 66.2, 431.7, 575.6),
      ],
      [
        f("parque-xicotencatl", 10, 0, 0, 580.0, 773.3),
        f("parque-xicotencatl", 11, 580.0, 0, 580.0, 773.3),
      ],
    ],
    // números:
    //   01 = PARQUE XICOTÉNCATL.jpg
    //   02 = XICO.jpg
    //   03 = XICO-6.jpg
    //   04 = XICO-8.jpg
    //   05 = XICO-11.jpg
    //   06 = XICO-12.jpg
    //   07 = XICO-13.jpg
    //   08 = XICO-22.jpg
    //   09 = XICO-28.jpg
    //   10 = XICO-30.jpg
    //   11 = XICO-34.jpg
  },
  {
    slug: "summitmma",
    titulo: "SummitMMA",
    // carpeta: 16 SUMMITMMA
    laminas: [
      [
        f("summitmma", 1, 0, 0, 580.0, 773.3),
        f("summitmma", 2, 580.0, 0, 580.0, 773.3),
      ],
      [f("summitmma", 3, 0, 0, 1232, 924.0)],
      [
        f("summitmma", 4, 0, 0, 580.1, 773.5),
        f("summitmma", 5, 708.3, 66.2, 431.7, 575.6),
      ],
      [
        f("summitmma", 6, 0, 0, 580.0, 773.3),
        f("summitmma", 7, 580.0, 0, 580.0, 773.3),
      ],
      [f("summitmma", 8, 0, 0, 1033, 581.1)],
      [f("summitmma", 9, 0, 0, 637.5, 850)],
      [f("summitmma", 10, 0, 0, 880, 495.0)],
    ],
    // números:
    //   01 = SUMMITMMA.jpg
    //   02 = SUMMIT-8.jpg
    //   03 = SUMMIT-16.jpg
    //   04 = SUMMIT-21.jpg
    //   05 = SUMMIT-23.jpg
    //   06 = SUMMIT-24.jpg
    //   07 = SUMMIT-26.jpg
    //   08 = SUMMIT-39.jpg
    //   09 = SUMMIT-46.jpg
    //   10 = SUMMIT-68.jpg
  },
  {
    slug: "border-medical-suites",
    titulo: "Border Medical Suites",
    // carpeta: 17 BORDER MEDICAL SUITES
    laminas: [
      [
        f("border-medical-suites", 1, 0, 0, 580.0, 773.3),
        f("border-medical-suites", 2, 580.0, 0, 580.0, 773.3),
      ],
      [
        f("border-medical-suites", 3, 0, 0, 580.1, 773.5),
        f("border-medical-suites", 4, 708.3, 66.2, 431.7, 575.6),
      ],
      [
        f("border-medical-suites", 5, 0, 0, 580.0, 773.3),
        f("border-medical-suites", 6, 580.0, 0, 580.0, 773.3),
      ],
    ],
    // números:
    //   01 = BORDER MEDICAL.jpg
    //   02 = BORDERMEDICAL EDITADAS-5.jpg
    //   03 = BORDERMEDICAL EDITADAS-12.jpg
    //   04 = BORDERMEDICAL EDITADAS-22.jpg
    //   05 = BORDERMEDICAL EDITADAS-23.jpg
    //   06 = BORDERMEDICAL EDITADAS-28.jpg
  },
  {
    slug: "canela-pinta",
    titulo: "Canela Pinta",
    // carpeta: 18 CANELA PINTA
    laminas: [
      [
        f("canela-pinta", 1, 0, 0, 580.0, 773.3),
        f("canela-pinta", 2, 580.0, 0, 580.0, 773.3),
      ],
      [
        f("canela-pinta", 3, 0, 0, 580.1, 773.5),
        f("canela-pinta", 4, 708.3, 66.2, 431.7, 575.6),
      ],
      [f("canela-pinta", 5, 0, 0, 637.5, 850)],
      [f("canela-pinta", 6, 0, 0, 1232, 924.0)],
      [
        f("canela-pinta", 7, 0, 0, 580.0, 773.3),
        f("canela-pinta", 8, 580.0, 0, 580.0, 773.3),
      ],
      [f("canela-pinta", 9, 0, 0, 1033, 774.8)],
    ],
    // números:
    //   01 = CANELA PINTA.jpg
    //   02 = CANELA SESION CORREGIDO-6.jpg
    //   03 = CANELA SESION CORREGIDO-8.jpg
    //   04 = CANELA SESION CORREGIDO-15.jpg
    //   05 = CANELA SESION CORREGIDO-16.jpg
    //   06 = CANELA SESION CORREGIDO-21.jpg
    //   07 = CANELA SESION CORREGIDO-24.jpg
    //   08 = CANELA SESION CORREGIDO-32.jpg
    //   09 = CANELA SESION CORREGIDO-43.jpg
  },
  {
    slug: "colaboratorio",
    titulo: "Colaboratorio",
    // carpeta: 19 COLABORATORIO
    laminas: [
      [f("colaboratorio", 1, 0, 0, 637.5, 850)],
      [f("colaboratorio", 2, 0, 0, 1232, 693.0)],
      [f("colaboratorio", 3, 0, 0, 1033, 774.8)],
      [f("colaboratorio", 4, 0, 0, 637.5, 850)],
      [f("colaboratorio", 5, 0, 0, 880, 660.0)],
      [f("colaboratorio", 6, 0, 0, 1232, 924.0)],
      [
        f("colaboratorio", 7, 0, 0, 580.0, 773.3),
        f("colaboratorio", 8, 580.0, 0, 580.0, 773.3),
      ],
      [
        f("colaboratorio", 9, 0, 0, 580.1, 773.5),
        f("colaboratorio", 10, 708.3, 66.2, 431.7, 575.6),
      ],
      [
        f("colaboratorio", 11, 0, 0, 580.0, 773.3),
        f("colaboratorio", 12, 580.0, 0, 580.0, 773.3),
      ],
      [f("colaboratorio", 13, 0, 0, 637.5, 850)],
      [f("colaboratorio", 14, 0, 0, 1033, 774.8)],
    ],
    // números:
    //   01 = COLABORATORIO.jpg
    //   02 = SESION EQUIPO REDO.jpg
    //   03 = ULTIMAS OFICINA-2.jpg
    //   04 = ULTIMAS OFICINA-3.jpg
    //   05 = ULTIMAS OFICINA-6.jpg
    //   06 = ULTIMAS OFICINA-8.jpg
    //   07 = ULTIMAS OFICINA-10.jpg
    //   08 = ULTIMAS OFICINA-16.jpg
    //   09 = ULTIMAS OFICINA-17.jpg
    //   10 = ULTIMAS OFICINA-18.jpg
    //   11 = ULTIMAS OFICINA-21.jpg
    //   12 = ULTIMAS OFICINA-23.jpg
    //   13 = ULTIMAS OFICINA-27.jpg
    //   14 = ULTIMAS OFICINA-30.jpg
  },
  {
    slug: "piezas",
    titulo: "Piezas",
    // carpeta: 20 PIEZAS
    laminas: [
      [
        f("piezas", 1, 0, 0, 580.0, 773.3),
        f("piezas", 2, 580.0, 0, 580.0, 773.3),
      ],
      [f("piezas", 3, 0, 0, 637.5, 850)],
      [f("piezas", 4, 0, 0, 1232, 924.0)],
      [
        f("piezas", 5, 0, 0, 580.1, 773.5),
        f("piezas", 6, 708.3, 66.2, 431.7, 575.6),
      ],
      [
        f("piezas", 7, 0, 0, 580.0, 773.3),
        f("piezas", 8, 580.0, 0, 435.0, 773.3),
      ],
    ],
    // números:
    //   01 = PIEZAS.jpg
    //   02 = PIEZAS CUARTO c.jpg
    //   03 = PIEZAS CUARTO-7.jpg
    //   04 = PIEZAS CUARTO-9.jpg
    //   05 = PIEZAS CUARTO-10.jpg
    //   06 = PIEZAS CUARTO-12.jpg
    //   07 = PIEZAS CUARTO-13.jpg
    //   08 = PIEZAS CUARTO-15.jpg
  },
  {
    slug: "coleccion-henry",
    titulo: "Colección Henry",
    // carpeta: 21 COLECCION HENRY
    laminas: [
      [f("coleccion-henry", 1, 0, 0, 1232, 821.1)],
      [f("coleccion-henry", 2, 0, 0, 1033, 688.5)],
      [
        f("coleccion-henry", 3, 0, 0, 515.4, 773.3),
        f("coleccion-henry", 4, 515.4, 0, 580.0, 773.3),
      ],
      [f("coleccion-henry", 5, 0, 0, 566.5, 850)],
      [f("coleccion-henry", 6, 0, 0, 880, 660.0)],
      [f("coleccion-henry", 7, 0, 0, 1232, 821.1)],
      [f("coleccion-henry", 8, 0, 0, 1033, 688.5)],
      [
        f("coleccion-henry", 9, 0, 0, 580.1, 773.5),
        f("coleccion-henry", 10, 708.3, 66.2, 431.7, 575.6),
      ],
      [
        f("coleccion-henry", 11, 0, 0, 580.0, 773.3),
        f("coleccion-henry", 12, 580.0, 0, 580.0, 773.3),
      ],
    ],
    // números:
    //   01 = COLECCIÓN HENRY.jpg
    //   02 = COLADO RIO-2.jpg
    //   03 = CORREGIDAS FINALES 2-2.jpg
    //   04 = HENRY EDITADAS-2.jpg
    //   05 = CORREGIDAS FINALES 2-3.jpg
    //   06 = COLADO RIO-6.jpg
    //   07 = COLADO RIO-9.jpg
    //   08 = COLADO RIO-13.jpg
    //   09 = HENRY EDITADAS-14.jpg
    //   10 = HENRY EDITADAS-29.jpg
    //   11 = HENRY EDITADAS-31.jpg
    //   12 = HENRY EDITADAS-47.jpg
  },
  {
    slug: "casa-walden",
    titulo: "Casa Walden",
    // carpeta: 22 CASA WALDEN
    laminas: [
      [f("casa-walden", 1, 0, 0, 566.5, 850)],
      [f("casa-walden", 2, 0, 0, 1232, 821.1)],
      [f("casa-walden", 3, 0, 0, 1033, 688.5)],
      [
        f("casa-walden", 4, 0, 0, 515.4, 773.3),
        f("casa-walden", 5, 515.4, 0, 580.0, 773.3),
      ],
      [
        f("casa-walden", 6, 0, 0, 515.5, 773.5),
        f("casa-walden", 7, 643.7, 66.2, 383.6, 575.6),
      ],
      [
        f("casa-walden", 8, 0, 0, 580.0, 773.3),
        f("casa-walden", 9, 580.0, 0, 580.0, 773.3),
      ],
      [f("casa-walden", 10, 0, 0, 880, 660.0)],
      [f("casa-walden", 11, 0, 0, 566.5, 850)],
      [f("casa-walden", 12, 0, 0, 1232, 821.1)],
    ],
    // números:
    //   01 = CASA WALDEN.jpg
    //   02 = CW EDITADAS_-2.jpg
    //   03 = CW EDITADAS N-3.jpg
    //   04 = CW EDITADAS N-5.jpg
    //   05 = CW EDITADAS N-6.jpg
    //   06 = CW EDITADAS_-7.jpg
    //   07 = CW EDITADAS_-9.jpg
    //   08 = CW EDITADAS_-11.jpg
    //   09 = CW EDITADAS_-13.jpg
    //   10 = CW EDITADAS_-15.jpg
    //   11 = CW EDITADAS_-19.jpg
    //   12 = CW EDITADAS_-21.jpg
  },
];
