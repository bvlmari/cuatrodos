import Landing from "./Landing";
import LandingVertical from "./LandingVertical";
import s from "./Landing.module.css";
import { getCatalogo } from "../../catalogo/servidor";
import { CatalogoProvider } from "../../catalogo/Contexto";

// Horizontal (computadora) o vertical (celular): el CSS muestra la que toca según la ventana.
export default async function LandingResponsive() {
  // la lista de proyectos sale del catálogo (lo que se edita en el BOH)
  const catalogo = await getCatalogo();
  return (
    <CatalogoProvider catalogo={catalogo}>
      <div className={s.soloHorizontal}>
        <Landing />
      </div>
      <div className={s.soloVertical}>
        <LandingVertical />
      </div>
    </CatalogoProvider>
  );
}
