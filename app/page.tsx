import { cookies } from "next/headers";
import Intro from "./components/Intro";
import AdminBar from "./components/AdminBar";
import { AUTH_COOKIE, isAdminToken } from "./utils/auth";

// Portada pública: intro de cuatrodos ("Estamos en Obra").
// Si entraste como admin, además ves la barrita para ir al sitio en obra.
export default async function Home() {
  const isAdmin = isAdminToken((await cookies()).get(AUTH_COOKIE)?.value);
  return (
    <>
      <Intro />
      {isAdmin && <AdminBar />}
    </>
  );
}
