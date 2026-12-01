"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/* Entrada del admin: cuatrodos.casa/entrar */
export default function Entrar() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    setCargando(false);
    if (data.success) {
      router.push("/inicio");
      router.refresh();
    } else {
      setError("Tú no eres cuatrodos");
    }
  };

  const font = { fontFamily: '"Alte Haas Grotesk", sans-serif', fontWeight: 700, letterSpacing: "-0.04em" };
  return (
    <div className="fixed inset-0 z-50 grid place-items-center" style={{ background: "var(--cd-negro)" }}>
      <div
        className="grid place-items-center"
        style={{ width: "min(100vw, 133.3333vh)", aspectRatio: "4 / 3", background: "var(--cd-crema)" }}
      >
        <form onSubmit={entrar} className="flex w-72 flex-col gap-3" style={{ color: "var(--cd-marino)", ...font }}>
          <div className="mb-2 flex gap-0">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} style={{ width: 18, height: 18, background: "var(--cd-marino)" }} />
            ))}
          </div>
          <label htmlFor="pw" className="text-2xl">¿Tú eres cuatrodos?</label>
          <input
            id="pw"
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border-b-2 bg-transparent py-2 text-base outline-none"
            style={{ borderColor: "var(--cd-marino)" }}
          />
          <button
            type="submit"
            disabled={cargando || !password}
            className="mt-2 py-2 text-sm disabled:opacity-40"
            style={{ background: "var(--cd-marino)", color: "var(--cd-crema)" }}
          >
            {cargando ? "Entrando…" : "Déjame entrar"}
          </button>
          <p className="h-5 text-sm" style={{ color: "#b3261e" }}>{error}</p>
        </form>
      </div>
    </div>
  );
}
