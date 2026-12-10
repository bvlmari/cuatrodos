"use client";

import { useEffect, useState } from "react";
import ProyectoPagina from "../../components/ProyectoPagina";
import type { ProyectoCat } from "../../catalogo/tipos";

// Vista previa del generador: la página del proyecto con lo que está en el editor (sin publicar)
export default function VistaPrevia() {
  const [p, setP] = useState<ProyectoCat | null | "falla">(null);
  useEffect(() => {
    let v: ProyectoCat | "falla" = "falla";
    try {
      const j = localStorage.getItem("cd-vista-previa");
      if (j) v = JSON.parse(j);
    } catch {}
    const id = requestAnimationFrame(() => setP(v));
    return () => cancelAnimationFrame(id);
  }, []);
  if (p === "falla")
    return (
      <p style={{ padding: 40 }}>
        No hay vista previa. Ábrela desde el generador.
      </p>
    );
  if (!p) return null;
  return (
    <>
      <ProyectoPagina proyecto={p} />
      <div
        style={{
          position: "fixed",
          left: 12,
          bottom: 12,
          zIndex: 100,
          background: "var(--cd-marino)",
          color: "var(--cd-crema)",
          font: "bold 13px 'Alte Haas Grotesk', sans-serif",
          padding: "6px 10px",
        }}
      >
        VISTA PREVIA · sin publicar
      </div>
    </>
  );
}
