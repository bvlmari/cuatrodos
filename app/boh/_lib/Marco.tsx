"use client";

import Link from "next/link";
import s from "./boh.module.css";

export type Paso = { label: string; href?: string };

// Encabezado de las herramientas del BOH: cuadros, ruta, título y botones (fijo arriba)
export default function Marco({
  ruta,
  titulo,
  acciones,
  children,
}: {
  ruta: Paso[];
  titulo: string;
  acciones?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={s.pantalla}>
      <div className={s.hoja}>
        <header className={s.barra}>
          <div>
            <div className={s.cuadros}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} />
              ))}
            </div>
            <div className={s.ruta}>
              <Link href="/boh">BOH</Link>
              {ruta.map((p) => (
                <span key={p.label}>
                  {" / "}
                  {p.href ? <Link href={p.href}>{p.label}</Link> : p.label}
                </span>
              ))}
            </div>
            <h1 className={s.tituloPagina}>{titulo}</h1>
          </div>
          {acciones && <div className={s.acciones}>{acciones}</div>}
        </header>
        {children}
      </div>
    </div>
  );
}

export function AvisoAlmacen() {
  return (
    <div className={s.aviso}>
      <b>Falta conectar el almacén de fotos.</b> Puedes ver todo, pero para
      guardar hay que conectar Vercel Blob una sola vez: en Vercel → tu proyecto
      → <b>Storage</b> → <b>Create Database</b> → <b>Blob</b> (acceso{" "}
      <b>Public</b>) → <b>Connect</b> al proyecto, y luego <b>Redeploy</b>.
    </div>
  );
}
