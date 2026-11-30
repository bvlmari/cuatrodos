"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Header from "./components/Header";
import AdminModal from "./components/AdminModal";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const [showAdminModal, setShowAdminModal] = useState(false);
    const pathname = usePathname();
    // La portada (intro) va a pantalla completa, sin header
    if (pathname === "/") return <>{children}</>;
    return (
        <>
            <Header showSecret={pathname !== "/admin"} onSecretClick={() => setShowAdminModal(true)} />
            {showAdminModal && (
                <AdminModal onClose={() => setShowAdminModal(false)} />
            )}
            {children}
        </>
    );
}