/*
  Texto de cada página de proyecto (textos_y_nuevo_formato.pdf). Va a la derecha, debajo del
  título. Cada elemento es un párrafo; lo que va entre **asteriscos** sale en negritas
  (diseñadores, clientes, edificios y nombres clave).
  Los proyectos que no aparecen aquí todavía no tienen texto (solo título y ficha).
*/
type Texto = { es: string[]; en: string[] };

export const TEXTOS_PROYECTO: Record<string, Texto> = {
  "concord-obra": {
    es: [
      "Proyecto de vivienda multifamiliar ubicado en la Colonia Cacho, Tijuana, BC, con diseño de **Walden**.",
      "Documentamos el proceso de obra con el objetivo de mostrar el rigor y la transparencia con los que la desarrolladora construye, generando confianza en cada etapa del proyecto.",
    ],
    en: [
      "Multifamily housing project in Colonia Cacho, Tijuana, BC, designed by **Walden**.",
      "We documented the construction process to show the rigor and transparency with which the developer builds, building trust at every stage of the project.",
    ],
  },
  "canela-pinta": {
    es: [
      "Proyecto comercial ubicado en Otay, Tijuana, BC.",
      "Un espacio acogedor y lleno de color, diseñado para integrarse a la vida de las comunidades estudiantiles cercanas y convertirse en su punto de encuentro.",
    ],
    en: [
      "Commercial project in Otay, Tijuana, BC.",
      "A warm, colorful space designed to become part of everyday life for the nearby student communities and to turn into their meeting point.",
    ],
  },
  "border-medical-suites": {
    es: [
      "Proyecto de arquitectura médica ubicado en la torre **Cosmopolitan City Center**, en la Zona Río de Tijuana, BC.",
      "Un esquema de consultorios compartidos pensado para atender a pacientes de ambos lados de la frontera, con espacios funcionales y una imagen profesional.",
    ],
    en: [
      "Medical architecture project in the **Cosmopolitan City Center** tower, in Tijuana’s Zona Río, BC.",
      "A shared-practice scheme designed to serve patients from both sides of the border, with functional spaces and a professional image.",
    ],
  },
  summitmma: {
    es: [
      "Gimnasio de artes marciales mixtas dirigido por el peleador **Eduardo Alvarado**, ubicado en la Colonia Cacho, Tijuana, BC.",
      "El mobiliario (bancas, mostrador y estanterías) fue diseñado por **Tres Trazos** para responder al uso intenso del espacio de entrenamiento.",
    ],
    en: [
      "Mixed martial arts gym run by fighter **Eduardo Alvarado**, in Colonia Cacho, Tijuana, BC.",
      "The furniture (benches, counter and shelving) was designed by **Tres Trazos** to withstand the intense use of a training space.",
    ],
  },
  "parque-xicotencatl": {
    es: [
      "Parque recreativo con áreas de juego, canchas y andadores, ubicado en la Colonia Xicoténcatl Leyva, Tijuana, BC.",
      "Un espacio público pensado para devolverle seguridad al barrio a través del juego, el deporte y la convivencia.",
    ],
    en: [
      "Recreational park with play areas, courts and walkways in Colonia Xicoténcatl Leyva, Tijuana, BC.",
      "A public space designed to bring safety back to the neighborhood through play, sports and community life.",
    ],
  },
  "casa-de-las-ideas": {
    es: [
      "Espacio público desarrollado por **Tijuana Innovadora** y dirigido por **Francisco Orozco**, ubicado en la Colonia Camino Verde, Tijuana, BC.",
      "Concebido como un punto de encuentro para el desarrollo de la colonia: un lugar donde los vecinos pueden aprender, compartir y crecer a través de talleres, pláticas y actividades abiertas.",
    ],
    en: [
      "Public space developed by **Tijuana Innovadora** and led by **Francisco Orozco**, in Colonia Camino Verde, Tijuana, BC.",
      "Conceived as a meeting point for the neighborhood’s development: a place where residents can learn, share and grow through workshops, talks and open activities.",
    ],
  },
  quapsula: {
    es: [
      "Proyecto comercial diseñado para **Quálitas Seguros**, ubicado en el Centro Comercial Playas, Tijuana, BC.",
      "Pensado para acercar los servicios de la aseguradora a la gente, con un espacio abierto, iluminado y fácil de identificar.",
    ],
    en: [
      "Commercial project designed for **Quálitas Seguros**, in Centro Comercial Playas, Tijuana, BC.",
      "Designed to bring the insurer’s services closer to people, with an open, well-lit and easy-to-spot space.",
    ],
  },
  "coleccion-henry": {
    es: [
      "Departamentos muestra del edificio **Henry**, ubicado en la Colonia Ermita Norte, Tijuana, BC.",
      "Cada departamento fue intervenido por un estudio distinto: **Manifesto**, **Vórtice** y **MODD**, ofreciendo distintas formas de habitar un mismo espacio.",
    ],
    en: [
      "Show apartments in the **Henry** building, in Colonia Ermita Norte, Tijuana, BC.",
      "Each apartment was designed by a different studio: **Manifesto**, **Vórtice** and **MODD**, offering different ways of living in the same space.",
    ],
  },
  piezas: {
    es: [
      "Serie de piezas de mobiliario en madera, diseñadas y construidas por **cuatrodos**: un librero bajo, repisas y un escritorio.",
      "Un ejercicio de diseño a escala de objeto, donde el material y el proceso de fabricación forman parte del resultado.",
    ],
    en: [
      "A series of wooden furniture pieces designed and built by **cuatrodos**: a low bookcase, shelves and a desk.",
      "A design exercise at the scale of the object, where the material and the making process are part of the result.",
    ],
  },
  colaboratorio: {
    es: [
      "Espacio colaborativo de oficinas ubicado en la Colonia La Mesa, Tijuana, BC.",
      "Pensado para reunir a equipos y proyectos afines a la arquitectura y la construcción en un mismo lugar de trabajo.",
    ],
    en: [
      "Collaborative office space in Colonia La Mesa, Tijuana, BC.",
      "Designed to bring together teams and projects related to architecture and construction in a single workplace.",
    ],
  },
  "sala-phelts": {
    es: [
      "Diseño interior de la sala de la familia **Phelts**, en Playas de Tijuana, Tijuana, BC.",
      "Un espacio de luz natural y tonos cálidos donde el piano, las plantas y las piezas heredadas de la familia conviven con mobiliario nuevo.",
    ],
    en: [
      "Interior design of the **Phelts** family’s living room, in Playas de Tijuana, Tijuana, BC.",
      "A space of natural light and warm tones where the piano, the plants and the family’s heirloom pieces live alongside new furniture.",
    ],
  },
  cria: {
    es: [
      "**CRIA**, Centro de Residencias e Investigación Artística, en el Valle de Guadalupe, Ensenada, BC.",
      "Abre sus puertas a artistas para que vivan, investiguen y produzcan obra en el valle.",
    ],
    en: [
      "**CRIA**, a center for artistic residencies and research in Valle de Guadalupe, Ensenada, BC.",
      "It opens its doors to artists so they can live, research and produce work in the valley.",
    ],
  },
  "burger-crib": {
    es: ["Proyecto comercial ubicado en **Multiplaza Santa Fe**, Tijuana, BC."],
    en: ["Commercial project in **Multiplaza Santa Fe**, Tijuana, BC."],
  },
  "arquitectura-fermentada": {
    es: [
      "Proyecto de **Tierra Estudio** que, por primera vez, abrió al público las ruinas del antiguo **Casino Agua Caliente**, en Tijuana, BC.",
      "Entre muros cubiertos de vegetación y espacios detenidos en el tiempo, la intervención reunió a artistas para devolverle vida a un lugar clave en la historia de la ciudad.",
    ],
    en: [
      "A **Tierra Estudio** project that, for the first time, opened the ruins of the old **Casino Agua Caliente** in Tijuana, BC, to the public.",
      "Among vegetation-covered walls and spaces frozen in time, the intervention brought artists together to give new life to a key place in the city’s history.",
    ],
  },
  "deportivo-abejas": {
    es: [
      "Parque recreativo y deportivo ubicado en la Colonia Cañadas del Florido, Tijuana, BC.",
      "Un espacio abierto que los vecinos hacen suyo, con el **Cerro de las Abejas** como protagonista del paisaje.",
    ],
    en: [
      "Recreational and sports park in Colonia Cañadas del Florido, Tijuana, BC.",
      "An open space that residents make their own, with **Cerro de las Abejas** as the centerpiece of the landscape.",
    ],
  },
  "cineteca-nacional-de-mexico": {
    es: [
      "Sede principal de la **Cineteca Nacional**, en la Ciudad de México.",
      "Una gran cubierta abierta reúne las salas, la plaza y los andadores en un solo espacio público, pensado para quedarse antes y después de la función.",
    ],
    en: [
      "Main venue of the **Cineteca Nacional**, in Mexico City.",
      "A large open canopy brings the theaters, the plaza and the walkways together into a single public space, made for staying before and after the show.",
    ],
  },
  "cineteca-nacional-chapultepec": {
    es: [
      "Nueva sede de la **Cineteca Nacional** en la Cuarta Sección del **Bosque de Chapultepec**, Ciudad de México.",
      "Un recinto rodeado de bosque, donde la arquitectura, el cine y la naturaleza conviven en un mismo recorrido.",
    ],
    en: [
      "New venue of the **Cineteca Nacional** in the Fourth Section of **Bosque de Chapultepec**, Mexico City.",
      "A venue surrounded by forest, where architecture, film and nature share a single route.",
    ],
  },
  "proceso-obra-dyca": {
    es: [
      "Documentación del proceso de obra de la **Subestación Panamericano** de la **CFE**, en la Colonia La Joya, Tijuana, BC.",
      "Un registro del trabajo diario en sitio: el equipo, la maquinaria y cada etapa de la construcción.",
    ],
    en: [
      "Documentation of the construction process of the **CFE**’s **Panamericano Substation**, in Colonia La Joya, Tijuana, BC.",
      "A record of daily work on site: the crew, the machinery and every stage of construction.",
    ],
  },
  "mirador-salsipuedes": {
    es: [
      "Mirador sobre la **Carretera Escénica Tijuana–Ensenada**, en Ensenada, BC.",
      "Un alto en el camino frente al Pacífico, donde los acantilados, el mar y la luz del atardecer son los protagonistas.",
    ],
    en: [
      "Lookout on the **Tijuana–Ensenada Scenic Highway**, in Ensenada, BC.",
      "A stop along the road facing the Pacific, where the cliffs, the sea and the sunset light take center stage.",
    ],
  },
  "roma-estudio": {
    es: [
      "Estudio de diseño de interiores y experiencias en el centro de Monterrey, NL.",
      "Fundado por los **hermanos Cárdenas**, el espacio funciona como oficina / hub creativo donde se generan experiencias para los usuarios.",
    ],
    en: [
      "Interior and experience design studio in downtown Monterrey, NL.",
      "Founded by the **Cárdenas brothers**, the space works as an office and creative hub where experiences are created for its users.",
    ],
  },
  "casa-walden": {
    es: [
      "Uno de los penthouses del edificio **Emerson**, ubicado en la Colonia Gabilondo, Tijuana, BC.",
      "Un espacio concebido tanto para las reuniones internas del equipo como para recibir a los clientes y mostrarles, de primera mano, la experiencia **Walden**.",
    ],
    en: [
      "One of the penthouses of the **Emerson** building, in Colonia Gabilondo, Tijuana, BC.",
      "A space conceived both for the team's internal meetings and for welcoming clients and showing them the **Walden** experience firsthand.",
    ],
  },
  "el-mayab": {
    es: [
      "Estadio de fútbol americano diseñado por el arquitecto **Miguel Montor** con la **SEDATU**, en Tecate, BC. Concluido en 2025.",
      "Además de canchas, suma áreas recreativas y un programa cultural para que la comunidad lo use más allá del día de juego.",
    ],
    en: [
      "American football stadium designed by architect **Miguel Montor** with **SEDATU**, in Tecate, BC. Completed in 2025.",
      "Besides the fields, it adds recreational areas and a cultural program so the community can use it beyond game day.",
    ],
  },
  "francis-calete": {
    es: [
      "Proyecto de vivienda en Tijuana, BC. Diseño por **Walden**.",
      "Departamentos de luz natural y tonos cálidos, con espacios comunes pensados para la convivencia entre vecinos.",
    ],
    en: [
      "Housing project in Tijuana, BC. Designed by **Walden**.",
      "Apartments full of natural light and warm tones, with shared spaces designed for neighbors to come together.",
    ],
  },
};
