"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/* Barrita del BOH (Back of House): solo la ve el admin con sesión iniciada. */
export default function BohBar() {
  const router = useRouter();
  // dentro de un iframe (vista de otra página) no se muestra
  const [enMarco, setEnMarco] = useState(false);
  useEffect(() => {
    if (window.self === window.top) return;
    const id = requestAnimationFrame(() => setEnMarco(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const salir = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/");
    router.refresh();
  };
  const link = "hover:opacity-60 transition-opacity";
  if (enMarco) return null;
  return (
    <div
      className="fixed bottom-3 right-3 z-[60] flex items-center gap-4 rounded-full px-4 py-2 text-xs tracking-tight shadow-lg"
      style={{ background: "var(--cd-marino)", color: "var(--cd-crema)", fontFamily: '"Alte Haas Grotesk", sans-serif', fontWeight: 700 }}
    >
      <span title="Back of House" style={{ opacity: 0.6 }}>BOH</span>
      <Link className={link} href="/">Portada pública</Link>
      <Link className={link} href="/boh">Back of House</Link>
      <button className={link} onClick={salir}>Salir</button>
    </div>
  );
}
