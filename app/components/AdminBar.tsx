"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

/* Barrita discreta que solo ve el admin: para moverse entre lo público y lo privado. */
export default function AdminBar() {
  const router = useRouter();
  const salir = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/");
    router.refresh();
  };
  const link = "hover:opacity-60 transition-opacity";
  return (
    <div
      className="fixed bottom-3 right-3 z-[60] flex items-center gap-4 rounded-full px-4 py-2 text-xs tracking-tight shadow-lg"
      style={{ background: "var(--cd-marino)", color: "var(--cd-crema)", fontFamily: '"Alte Haas Grotesk", sans-serif', fontWeight: 700 }}
    >
      <span style={{ opacity: 0.6 }}>MODO ADMIN</span>
      <Link className={link} href="/">Portada pública</Link>
      <Link className={link} href="/inicio">Sitio en obra</Link>
      <Link className={link} href="/admin">Panel</Link>
      <button className={link} onClick={salir}>Salir</button>
    </div>
  );
}
