/*
  Sesiones de la página inicial, en el orden de titulos.pdf (columna por columna).
  Para agregar, quitar o reordenar sesiones, edita esta lista.
  - portada: foto en public/media/portadas/ (recortada a 1354 x 1742)
  - categoria: para el menú de filtros (Vivienda / Interiores / Comercial / Espacio Público / Obra / Oficinas)
*/
import { PROYECTOS } from "../proyectos";

export type Categoria =
  | "vivienda"
  | "interiores"
  | "comercial"
  | "espacio-publico"
  | "obra"
  | "oficinas";

export type Sesion = {
  titulo: string;
  por?: string; // quién; si no hay, solo se muestra el año
  year: string;
  portada: string;
  portada2?: string; // segunda foto (la de la derecha); si no hay, se repite la portada
  categoria?: Categoria;
  ciudad?: string; // si no se pone, es Tijuana, BC
  pagina?: string; // si la sesión ya tiene su página (/proyectos/<pagina>), su nombre en la lista lleva ahí
};
export const CIUDAD_DEFAULT = "Tijuana, BC";

const p = (archivo: string) => `/media/portadas/${archivo}.jpg`;

const LISTA: Sesion[] = [
  {
    titulo: "Concord Obra",
    por: "Walden",
    year: "2026",
    portada: p("concord-obra"),
    categoria: "obra",
  },
  {
    titulo: "Casa Walden",
    por: "Walden",
    year: "2026",
    portada: p("casa-walden"),
    categoria: "vivienda",
  },
  {
    titulo: "Colección Henry",
    por: "Walden",
    year: "2026",
    portada: p("coleccion-henry"),
    categoria: "vivienda",
  },
  {
    titulo: "Piezas",
    por: "cuatrodos",
    year: "2026",
    portada: p("piezas"),
    categoria: "interiores",
  },
  {
    titulo: "Colaboratorio",
    por: "Colaboratorio de Arquitectura",
    year: "2026",
    portada: p("colaboratorio"),
    categoria: "oficinas",
  },
  {
    titulo: "Canela Pinta",
    por: "Tierra Estudio",
    year: "2026",
    portada: p("canela-pinta"),
    categoria: "comercial",
  },
  {
    titulo: "Border Medical Suites",
    por: "Border Arquitectos",
    year: "2026",
    portada: p("border-medical"),
    categoria: "comercial",
  },
  {
    titulo: "SummitMMA",
    por: "Tres Trazos",
    year: "2026",
    portada: p("summitmma"),
    categoria: "comercial",
  },
  {
    titulo: "Parque Xicoténcatl",
    por: "Taller Capital",
    year: "2026",
    portada: p("parque-xicotencatl"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Casa de las Ideas",
    por: "CROstudio",
    year: "2026",
    portada: p("casa-de-las-ideas"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Sala Phelts",
    por: "MODD",
    year: "2026",
    portada: p("sala-phelts"),
    categoria: "interiores",
  },
  {
    titulo: "CRIA",
    por: "TADO / Localista",
    year: "2026",
    portada: p("cria"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Quápsula",
    por: "Tremendo Taller",
    year: "2026",
    portada: p("quapsula"),
    categoria: "comercial",
  },
  {
    titulo: "El Mayab",
    ciudad: "Tecate, BC",
    por: "Miguel Montor",
    year: "2026",
    portada: p("el-mayab"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Burger Crib",
    por: "Tierra Estudio",
    year: "2026",
    portada: p("burger-crib"),
    categoria: "comercial",
  },
  {
    titulo: "Arquitectura Fermentada",
    por: "Tierra Estudio",
    year: "2026",
    portada: p("arquitectura-fermentada"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Deportivo “Abejas”",
    por: "Border Arquitectos",
    year: "2026",
    portada: p("deportivo-abejas"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Francis Calete",
    por: "Walden",
    year: "2026",
    portada: p("francis"),
    categoria: "vivienda",
  },
  {
    titulo: "Cineteca Nacional Chapultepec",
    ciudad: "Ciudad de México",
    por: "Taller Mauricio Rocha",
    year: "2026",
    portada: p("cineteca-nacional-chapultepec"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Cineteca Nacional de México",
    ciudad: "Ciudad de México",
    por: "Rojkind Arquitectos",
    year: "2026",
    portada: p("cineteca-nacional-de-mexico"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Proceso de Obra DYCA",
    por: "DYCA",
    year: "2026",
    portada: p("proceso-obra-dyca"),
    categoria: "obra",
  },
  {
    titulo: "R.o.m.a Estudio",
    ciudad: "Monterrey, NL",
    por: "R.o.m.a Estudio",
    year: "2026",
    portada: p("roma-estudio"),
    categoria: "espacio-publico",
  },
  {
    titulo: "Mirador Salsipuedes",
    year: "2025",
    portada: p("mirador-salsipuedes"),
    categoria: "espacio-publico",
  },
];

// cada sesión que tiene su página en proyectos.ts (mismo título) la abre desde la lista
export const SESIONES: Sesion[] = LISTA.map((s) => ({
  ...s,
  pagina: s.pagina ?? PROYECTOS.find((x) => x.titulo === s.titulo)?.slug,
}));

export const FILTROS: { id: Categoria | "todo"; label: string; en: string }[] =
  [
    { id: "todo", label: "Todo", en: "All" },
    { id: "vivienda", label: "Vivienda", en: "Residential" },
    { id: "interiores", label: "Interiores", en: "Interiors" },
    { id: "comercial", label: "Comercial", en: "Commercial" },
    { id: "espacio-publico", label: "Espacio Público", en: "Public Space" },
    { id: "obra", label: "Obra", en: "Construction" },
    { id: "oficinas", label: "Oficinas", en: "Offices" },
  ];

// Separación de opening.pdf: las primeras 6 exactas; después, el mismo paso
const TOPS = [229, 377.5, 525.8, 679.9, 836.45, 993];
const STEP = 156.5;
export const topOf = (i: number) =>
  i < TOPS.length
    ? TOPS[i]
    : TOPS[TOPS.length - 1] + (i - TOPS.length + 1) * STEP;
