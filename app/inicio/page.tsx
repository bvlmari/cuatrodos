import { redirect } from "next/navigation";

// La home vieja se movió al archivo del BOH
export default function Inicio() {
  redirect("/boh/archivo");
}
