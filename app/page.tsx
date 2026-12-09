import { cookies } from "next/headers";
import LandingResponsive from "./components/landing/LandingResponsive";
import EnProceso from "./components/landing/EnProceso";
import PortadaFotos from "./components/landing/PortadaFotos";
import { AUTH_COOKIE, isAdminToken } from "./utils/auth";

// Portada pública mientras terminamos el sitio: la página inicial nueva, viva pero borrosa,
// con "Seguimos trabajando. ¡Nos vemos pronto!". El admin (sesión del BOH) la ve sin blur,
// y al entrar le sale primero la portada de fotos.
export default async function Home() {
  const isAdmin = isAdminToken((await cookies()).get(AUTH_COOKIE)?.value);
  return (
    <>
      {/* portada de fotos (antes de la página: decide si sale y apaga la animación de entrada) */}
      {isAdmin && <PortadaFotos />}
      <LandingResponsive />
      {!isAdmin && <EnProceso />}
    </>
  );
}
