import type { Metadata } from "next";
import VideosPagina from "../components/VideosPagina";
import { getCatalogo } from "../catalogo/servidor";

export const metadata: Metadata = { title: "Videos · cuatrodos" };

export default async function Videos() {
  return <VideosPagina videos={(await getCatalogo()).videos} />;
}
