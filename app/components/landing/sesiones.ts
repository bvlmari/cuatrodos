/*
  Sesiones de la página inicial, en el orden de titulos.pdf (columna por columna).
  Para agregar, quitar o reordenar sesiones, edita esta lista.
  - portada: foto en public/media/portadas/ (recortada a 1354 x 1742)
  - categoria: para los filtros Vivienda / Comercial / Espacio Público (pendiente de asignar)
*/
export type Categoria = "vivienda" | "comercial" | "espacio-publico";

export type Sesion = {
  titulo: string;
  por?: string; // quién; si no hay, solo se muestra el año
  year: string;
  portada: string;
  categoria?: Categoria;
};

const p = (archivo: string) => `/media/portadas/${archivo}.jpg`;

export const SESIONES: Sesion[] = [
  {
    titulo: "Concord Obra",
    por: "Walden",
    year: "2026",
    portada: p("concord-obra"),
  },
  {
    titulo: "Casa Walden",
    por: "Walden",
    year: "2026",
    portada: p("casa-walden"),
  },
  {
    titulo: "Colección Henry",
    por: "Walden",
    year: "2026",
    portada: p("coleccion-henry"),
  },
  {
    titulo: "Colaboratorio",
    por: "Colaboratorio de Arquitectura",
    year: "2026",
    portada: p("colaboratorio"),
  },
  {
    titulo: "Canela Pinta",
    por: "Tierra Estudio",
    year: "2026",
    portada: p("canela-pinta"),
  },
  {
    titulo: "Border Medical Suites",
    por: "Border Arquitectos",
    year: "2026",
    portada: p("border-medical"),
  },
  {
    titulo: "SummitMMA",
    por: "Tres Trazos",
    year: "2026",
    portada: p("summitmma"),
  },
  {
    titulo: "Parque Xicoténcatl",
    por: "Taller Capital",
    year: "2026",
    portada: p("parque-xicotencatl"),
  },
  {
    titulo: "Casa de las Ideas",
    por: "CROstudio",
    year: "2026",
    portada: p("casa-de-las-ideas"),
  },
  {
    titulo: "Sala Phelts",
    por: "MODD",
    year: "2026",
    portada: p("sala-phelts"),
  },
  { titulo: "CRIA", por: "TADO / Localista", year: "2026", portada: p("cria") },
  {
    titulo: "Quápsula",
    por: "Tremendo Taller",
    year: "2026",
    portada: p("quapsula"),
  },
  {
    titulo: "El Mayab",
    por: "Miguel Montor",
    year: "2026",
    portada: p("el-mayab"),
  },
  {
    titulo: "Burger Crib",
    por: "Tierra Estudio",
    year: "2026",
    portada: p("burger-crib"),
  },
  {
    titulo: "Arquitectura Fermentada",
    por: "Tierra Estudio",
    year: "2026",
    portada: p("arquitectura-fermentada"),
  },
  {
    titulo: "Deportivo “Abejas”",
    por: "Border Arquitectos",
    year: "2026",
    portada: p("deportivo-abejas"),
  },
  {
    titulo: "Francis Calete",
    por: "Walden",
    year: "2026",
    portada: p("francis"),
  },
  {
    titulo: "Cineteca Nacional Chapultepec",
    por: "Taller Mauricio Rocha",
    year: "2026",
    portada: p("cineteca-nacional-chapultepec"),
  },
  {
    titulo: "Cineteca Nacional de México",
    por: "Rojkind Arquitectos",
    year: "2026",
    portada: p("cineteca-nacional-de-mexico"),
  },
  {
    titulo: "Proceso de Obra DYCA",
    por: "DYCA",
    year: "2026",
    portada: p("proceso-obra-dyca"),
  },
  {
    titulo: "R.o.m.a Estudio",
    por: "R.o.m.a Estudio",
    year: "2026",
    portada: p("roma-estudio"),
  },
  {
    titulo: "Mirador Salsipuedes",
    year: "2025",
    portada: p("mirador-salsipuedes"),
  },
];

export const FILTROS: { id: Categoria | "todo"; label: string }[] = [
  { id: "todo", label: "Todo" },
  { id: "vivienda", label: "Vivienda" },
  { id: "comercial", label: "Comercial" },
  { id: "espacio-publico", label: "Espacio Público" },
];

// Separación de opening.pdf: las primeras 6 exactas; después, el mismo paso
const TOPS = [229, 377.5, 525.8, 679.9, 836.45, 993];
const STEP = 156.5;
export const topOf = (i: number) =>
  i < TOPS.length
    ? TOPS[i]
    : TOPS[TOPS.length - 1] + (i - TOPS.length + 1) * STEP;
