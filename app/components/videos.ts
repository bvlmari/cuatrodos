/*
  Lista de videos de la página /videos (videos.pdf). Uno por sección, en este orden.
  - vimeo: el número del video en Vimeo; prop: ancho/alto del video (4:3 o 16:9).
  - titulo: renglones del título; cada renglón puede ir en negritas.
  - texto: párrafos; dentro del texto, lo que va entre **asteriscos** sale en negritas
    y un salto de renglón (\n) corta el renglón.
  - etiquetas: renglón de "• Duplex  • Mano de Obra  • Concreto" (opcional).
*/

type Renglon = { t: string; bold?: boolean };
type Textos = { titulo: Renglon[]; texto: string[]; etiquetas?: string[] };

export type Video = {
  vimeo: string;
  // ficha de abajo: Proyecto / Cliente / Tipo / (Documentación: cuatrodos, ©) / año
  ficha: { proyecto: string; cliente?: string; tipo: Categoria; year: string };
  prop: number;
  poppins?: boolean; // el título de El Parque & El Cerro va en Poppins, centrado
  es: Textos;
  en: Textos;
};

import type { Categoria } from "./landing/sesiones";

const ESPACIO_TITULO: Renglon[] = [{ t: "ESPACIO" }, { t: "CREAMOS" }];

export const VIDEOS: Video[] = [
  {
    vimeo: "1252519050",
    ficha: {
      proyecto: "Colaboratorio",
      cliente: "Tierra Estudio",
      tipo: "oficinas",
      year: "2026",
    },
    prop: 4 / 3,
    es: {
      titulo: [
        ...ESPACIO_TITULO,
        { t: "En el espacio que creamos," },
        { t: "el espacio en el que creemos." },
      ],
      texto: [
        "**ESPACIO CREAMOS** es una pieza que documenta a **colaboratorio**, un conjunto de oficinas diseñado y orientado para proyectos de arquitectura y construcción.",
        "En este espacio vive **Tierra Estudio** donde diseñan y gestionan sus proyectos.",
      ],
    },
    en: {
      titulo: [
        ...ESPACIO_TITULO,
        { t: "In the space we create," },
        { t: "the space we believe in." },
      ],
      texto: [
        "**ESPACIO CREAMOS** is a piece that documents **colaboratorio**, a group of offices designed and oriented for architecture and construction projects.",
        "**Tierra Estudio** lives in this space, where they design and manage their projects.",
      ],
    },
  },
  {
    vimeo: "1246130985",
    ficha: {
      proyecto: "Casa La Presa",
      cliente: "Tierra Estudio",
      tipo: "obra",
      year: "2026",
    },
    prop: 16 / 9,
    es: {
      titulo: [{ t: "Arranque de Obra" }, { t: "Casa La Presa", bold: true }],
      texto: [
        "Documentación de arranque de obra en Casa La Presa por **Tierra Estudio.**",
        "Se capturó la esencia del primer día de trabajo en una obra y sus respectivos trabajos preliminares como limpieza de terreno, demolición de elementos existentes, trabajos con maquinaria pesada, etc.",
      ],
    },
    en: {
      titulo: [{ t: "Arranque de Obra" }, { t: "Casa La Presa", bold: true }],
      texto: [
        "Documentation of the start of construction at Casa La Presa by **Tierra Estudio.**",
        "It captures the essence of the first day of work on a site and its preliminary tasks, such as clearing the land, demolishing existing elements, work with heavy machinery, etc.",
      ],
    },
  },
  {
    vimeo: "1239979407",
    ficha: {
      proyecto: "Río Living",
      cliente: "Border Arquitectos",
      tipo: "obra",
      year: "2026",
    },
    prop: 16 / 9,
    es: {
      titulo: [{ t: "ENTRE" }, { t: "CONCRETO", bold: true }],
      texto: [
        "Documentación para **Border Arquitectos** en Río Living.\nColado de Zapatas.",
        "Movimiento, Castillos, Concreto.",
      ],
    },
    en: {
      titulo: [{ t: "ENTRE" }, { t: "CONCRETO", bold: true }],
      texto: [
        "Documentation for **Border Arquitectos** at Río Living.\nPouring of footings.",
        "Movement, Columns, Concrete.",
      ],
    },
  },
  {
    vimeo: "1221587641",
    ficha: {
      proyecto: "Duplex Playas",
      cliente: "Border Arquitectos",
      tipo: "obra",
      year: "2026",
    },
    prop: 16 / 9,
    es: {
      titulo: [{ t: "COLADO", bold: true }],
      texto: [
        "Documentación para **Border Arquitectos** en Duplex Playas.\nColado de losa de azotea.",
        "Introducción de elementos como personajes.",
      ],
      etiquetas: ["Duplex", "Mano de Obra", "Concreto"],
    },
    en: {
      titulo: [{ t: "COLADO", bold: true }],
      texto: [
        "Documentation for **Border Arquitectos** at Duplex Playas.\nPouring of the roof slab.",
        "Introducing elements as characters.",
      ],
      etiquetas: ["Duplex", "Labor", "Concrete"],
    },
  },
  {
    vimeo: "1221239372",
    ficha: {
      proyecto: "El Mayab",
      cliente: "Miguel Montor",
      tipo: "espacio-publico",
      year: "2026",
    },
    prop: 16 / 9,
    es: {
      titulo: [{ t: "EL MAYAB" }],
      texto: [
        "Documentación de Espacio público Estadio de Fútbol Americano “El Mayab” por el Arquitecto **Miguel Montor** en Tecate BC.",
      ],
    },
    en: {
      titulo: [{ t: "EL MAYAB" }],
      texto: [
        "Documentation of the public space “El Mayab” American Football Stadium by architect **Miguel Montor** in Tecate BC.",
      ],
    },
  },
  {
    vimeo: "1214909006",
    ficha: {
      proyecto: "Deportivo “Abejas”",
      cliente: "Border Arquitectos",
      tipo: "espacio-publico",
      year: "2026",
    },
    prop: 16 / 9,
    poppins: true,
    es: {
      titulo: [{ t: "EL PARQUE" }, { t: "&" }, { t: "EL CERRO" }],
      texto: [
        "Documentación de Deportivo “Abejas” para **Border Arquitectos.**",
        "Este proyecto buscó entender las dinámicas sociales, deportivas y culturales que la arquitectura resolvió.",
      ],
    },
    en: {
      titulo: [{ t: "EL PARQUE" }, { t: "&" }, { t: "EL CERRO" }],
      texto: [
        "Documentation of Deportivo “Abejas” for **Border Arquitectos.**",
        "This project sought to understand the social, sports and cultural dynamics that the architecture resolved.",
      ],
    },
  },
];
