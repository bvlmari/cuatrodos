import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProyectoPagina from "../../components/ProyectoPagina";
import { getCatalogo } from "../../catalogo/servidor";

// Los proyectos salen del catálogo (BOH). Los nuevos se generan la primera vez que alguien entra.
export async function generateStaticParams() {
  const c = await getCatalogo();
  return c.proyectos.filter((p) => p.laminas.length).map((p) => ({ slug: p.slug }));
}

const buscar = async (slug: string) =>
  (await getCatalogo()).proyectos.find((x) => x.slug === slug && x.laminas.length);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const p = await buscar((await params).slug);
  return { title: p ? `${p.titulo} · cuatrodos` : "cuatrodos" };
}

export default async function Proyecto({ params }: { params: Promise<{ slug: string }> }) {
  const p = await buscar((await params).slug);
  if (!p) notFound();
  return <ProyectoPagina proyecto={p} />;
}
