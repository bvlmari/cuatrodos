/*
  Sesiones de la página inicial, en el orden de titulos.pdf (columna por columna).
  Para agregar, quitar o reordenar sesiones, edita esta lista.
*/
export type Sesion = {
  titulo: string;
  por?: string; // quién; si no hay, solo se muestra el año
  year: string;
};

export const SESIONES: Sesion[] = [
  { titulo: "Concord Obra", por: "Walden", year: "2026" },
  { titulo: "Casa Walden", por: "Walden", year: "2026" },
  { titulo: "Colección Henry", por: "Walden", year: "2026" },
  {
    titulo: "Colaboratorio",
    por: "Colaboratorio de Arquitectura",
    year: "2026",
  },
  { titulo: "Canela Pinta", por: "Tierra Estudio", year: "2026" },
  { titulo: "Border Medical Suites", por: "Border Arquitectos", year: "2026" },
  { titulo: "SummitMMA", por: "Tres Trazos", year: "2026" },
  { titulo: "Parque Xicoténcatl", por: "Taller Capital", year: "2026" },
  { titulo: "Casa de las Ideas", por: "CROstudio", year: "2026" },
  { titulo: "Sala Phelts", por: "MODD", year: "2026" },
  { titulo: "CRIA", por: "TADO / Localista", year: "2026" },
  { titulo: "Quápsula", por: "Tremendo Taller", year: "2026" },
  { titulo: "El Mayab", por: "Miguel Montor", year: "2026" },
  { titulo: "Burger Crib", por: "Tierra Estudio", year: "2026" },
  { titulo: "Arquitectura Fermentada", por: "Tierra Estudio", year: "2026" },
  { titulo: "Deportivo “Abejas”", por: "Border Arquitectos", year: "2026" },
  { titulo: "Francis Calete", por: "Walden", year: "2026" },
  {
    titulo: "Cineteca Nacional Chapultepec",
    por: "Taller Mauricio Rocha",
    year: "2026",
  },
  {
    titulo: "Cineteca Nacional de México",
    por: "Rojkind Arquitectos",
    year: "2026",
  },
  { titulo: "Hair Clinic", por: "Border Arquitectos", year: "2026" },
  { titulo: "Proceso de Obra DYCA", por: "DYCA", year: "2026" },
  { titulo: "R.o.m.a Estudio", por: "R.o.m.a Estudio", year: "2026" },
  { titulo: "Mirador Salsipuedes", year: "2025" },
];

// Separación de opening.pdf: las primeras 6 exactas; después, el mismo paso
const TOPS = [229, 377.5, 525.8, 679.9, 836.45, 993];
const STEP = 156.5;
export const topOf = (i: number) =>
  i < TOPS.length
    ? TOPS[i]
    : TOPS[TOPS.length - 1] + (i - TOPS.length + 1) * STEP;
