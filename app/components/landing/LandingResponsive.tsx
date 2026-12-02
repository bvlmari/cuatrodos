import Landing from "./Landing";
import LandingVertical from "./LandingVertical";
import s from "./Landing.module.css";

// Horizontal (computadora) o vertical (celular): el CSS muestra la que toca según la ventana.
export default function LandingResponsive() {
  return (
    <>
      <div className={s.soloHorizontal}>
        <Landing />
      </div>
      <div className={s.soloVertical}>
        <LandingVertical />
      </div>
    </>
  );
}
