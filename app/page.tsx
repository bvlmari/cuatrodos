import LandingResponsive from "./components/landing/LandingResponsive";
import EnProceso from "./components/landing/EnProceso";

// Portada pública mientras terminamos el sitio: la página inicial nueva, viva pero borrosa,
// con un recuadro nítido y "Seguimos trabajando. ¡Nos vemos pronto!".
// La página sin blur se revisa en el BOH (/boh/landing).
export default function Home() {
  return (
    <>
      <LandingResponsive />
      <EnProceso />
    </>
  );
}
