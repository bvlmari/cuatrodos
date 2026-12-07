import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProyectoPagina from "../../components/ProyectoPagina";
import { PROYECTOS } from "../../components/proyectos";

export function generateStaticParams() {
  return PROYECTOS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = PROYECTOS.find((x) => x.slug === slug);
  return { title: p ? `${p.titulo} · cuatrodos` : "cuatrodos" };
}

export default async function Proyecto({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!PROYECTOS.some((p) => p.slug === slug)) notFound();
  return <ProyectoPagina slug={slug} />;
}
