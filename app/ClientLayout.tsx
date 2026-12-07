"use client";

import { usePathname } from "next/navigation";
import Header from "./components/Header";
import BohBar from "./components/BohBar";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    // La portada (intro) y la entrada del admin van a pantalla completa, sin header
    if (pathname === "/" || pathname === "/video" || pathname === "/acerca" || pathname === "/registro" || pathname === "/contacto" || pathname === "/videos" || pathname === "/entrar" || pathname.startsWith("/proyectos/")) return <>{children}</>;
    // El BOH usa el diseño nuevo, sin el header viejo (menos el archivo del sitio viejo)
    if (pathname.startsWith("/boh") && !pathname.startsWith("/boh/archivo")) return <>{children}<BohBar /></>;
    // Todo lo demás es BOH: solo lo ve el admin (lo protege proxy.ts)
    return (
        <>
            <Header />
            {children}
            <BohBar />
        </>
    );
}
