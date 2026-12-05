import type { Metadata } from "next";
import VideosPagina from "../components/VideosPagina";

export const metadata: Metadata = { title: "Videos · cuatrodos" };

export default function Videos() {
  return <VideosPagina />;
}
