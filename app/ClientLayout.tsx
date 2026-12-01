"use client";

import { usePathname } from "next/navigation";
import Header from "./components/Header";
import AdminBar from "./components/AdminBar";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    // La portada (intro) y la entrada del admin van a pantalla completa, sin header
    if (pathname === "/" || pathname === "/entrar") return <>{children}</>;
    // Todo lo demás solo lo ve el admin (lo protege proxy.ts)
    return (
        <>
            <Header />
            {children}
            <AdminBar />
        </>
    );
}
