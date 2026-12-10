import Link from "next/link";

/*
  BOH (Back of House): la entrada privada del admin.
  Aquí van apareciendo las páginas nuevas mientras se construyen.
*/
const font = {
  fontFamily: '"Alte Haas Grotesk", sans-serif',
  letterSpacing: "-0.04em",
} as const;

type Item = { titulo: string; nota: string; href?: string };
const SECCIONES: { nombre: string; items: Item[] }[] = [
  {
    nombre: "Sitio nuevo",
    items: [
      {
        titulo: "Página inicial",
        nota: "La nueva, en pruebas. Todavía no es pública.",
        href: "/boh/landing",
      },
      {
        titulo: "Portada pública",
        nota: "Lo que ve todo el mundo: Seguimos trabajando.",
        href: "/",
      },
    ],
  },
  {
    nombre: "Proyectos",
    items: [
      {
        titulo: "Lista de proyectos",
        nota: "Ordenar, editar o eliminar proyectos.",
        href: "/boh/proyectos",
      },
      {
        titulo: "Nuevo proyecto de fotos",
        nota: "Sube las fotos y arma su página.",
        href: "/boh/proyectos/nuevo",
      },
    ],
  },
  {
    nombre: "Videos",
    items: [
      {
        titulo: "Lista de videos",
        nota: "Ordenar, editar o eliminar videos.",
        href: "/boh/videos",
      },
      {
        titulo: "Nuevo video",
        nota: "Link de Vimeo, textos y ficha.",
        href: "/boh/videos/nuevo",
      },
    ],
  },
  {
    nombre: "Archivo",
    items: [
      {
        titulo: "Sitio viejo",
        nota: "Recuerdo. Lo vamos a ir retirando.",
        href: "/boh/archivo",
      },
    ],
  },
];

export default function Boh() {
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center overflow-auto"
      style={{ background: "var(--cd-crema)" }}
    >
      <div
        className="relative flex flex-col justify-center"
        style={{
          width: "min(100vw, 133.3333vh)",
          aspectRatio: "4 / 3",
          background: "var(--cd-crema)",
          color: "var(--cd-marino)",
          ...font,
        }}
      >
        <div className="mx-auto w-[min(80%,640px)]">
          <div className="mb-3 flex">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                style={{
                  width: 18,
                  height: 18,
                  background: "var(--cd-marino)",
                }}
              />
            ))}
          </div>
          <h1 className="text-4xl font-bold">BOH</h1>
          <p
            className="mb-10 text-lg font-bold"
            style={{ color: "var(--cd-gris)" }}
          >
            Back of House
          </p>

          {SECCIONES.map((s) => (
            <section key={s.nombre} className="mb-6">
              <h2
                className="mb-2 border-b pb-1 text-xs font-bold uppercase"
                style={{ borderColor: "var(--cd-marino)" }}
              >
                {s.nombre}
              </h2>
              {s.items.map((it) =>
                it.href ? (
                  <Link
                    key={it.titulo}
                    href={it.href}
                    className="flex justify-between py-1 hover:opacity-60"
                  >
                    <span className="font-bold">{it.titulo}</span>
                    <span
                      className="text-sm"
                      style={{ color: "var(--cd-gris)" }}
                    >
                      {it.nota}
                    </span>
                  </Link>
                ) : (
                  <div
                    key={it.titulo}
                    className="flex justify-between py-1 opacity-50"
                  >
                    <span className="font-bold">{it.titulo}</span>
                    <span className="text-sm">{it.nota}</span>
                  </div>
                ),
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
