import { cookies } from "next/headers";
import Landing from "./components/landing/Landing";
import BohBar from "./components/BohBar";
import { AUTH_COOKIE, isAdminToken } from "./utils/auth";

// Portada pública: la página inicial con todas las sesiones.
// Si entraste al BOH (admin), además ves la barrita del BOH.
export default async function Home() {
  const isAdmin = isAdminToken((await cookies()).get(AUTH_COOKIE)?.value);
  return (
    <>
      <Landing />
      {isAdmin && <BohBar />}
    </>
  );
}
