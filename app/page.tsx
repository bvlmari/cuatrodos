import { cookies } from "next/headers";
import Intro from "./components/Intro";
import BohBar from "./components/BohBar";
import { AUTH_COOKIE, isAdminToken } from "./utils/auth";

// Portada pública: intro de cuatrodos ("Estamos en Obra").
// Si entraste al BOH (admin), además ves la barrita del BOH.
export default async function Home() {
  const isAdmin = isAdminToken((await cookies()).get(AUTH_COOKIE)?.value);
  return (
    <>
      <Intro />
      {isAdmin && <BohBar />}
    </>
  );
}
