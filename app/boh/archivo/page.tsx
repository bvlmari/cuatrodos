'use client';
import Image from "next/image";
import Link from "next/link";
import { Post } from "../../types";
import { usePosts } from "../../hooks/usePosts";
import { useHomeImages } from "../../hooks/useHomeImages";

export default function Home() {
  const { posts, loading } = usePosts();
  const { images, loading: imagesLoading } = useHomeImages();
  const emailUser = "cuatrodos.contacto";
  const emailDomain = "gmail.com";
  const email = `${emailUser}@${emailDomain}`;

  return (
    <>
    <div
      className="mb-8 px-4 py-2 text-xs"
      style={{ background: "var(--cd-marino)", color: "var(--cd-crema)", fontFamily: '"Alte Haas Grotesk", sans-serif', fontWeight: 700 }}
    >
      BOH · ARCHIVO — ESTE ES EL SITIO VIEJO. LO GUARDAMOS DE RECUERDO Y LO VAMOS A IR RETIRANDO.
    </div>
    <div className="flex items-start justify-between gap-20">
      <div className="max-w-180 text-xl">
        <p className="mb-10">
          <strong>cuatrodos</strong> es un proyecto de fotografia y video enfocado en arquitectura y
          fotografía urbana, basado en <strong>Baja California</strong>.
        </p>
        <p className="mb-10">
          Dirigido por el Arquitecto y Fotógrafo <strong>Rodolfo López Castillo</strong>
        </p>
        <div className="mb-20">
          {loading ? (
            <div className="animate-pulse text-gray-400">Cargando posts...</div>
          ) : (posts.map((post: Post, index) => (
              <div className="flex justify-between mb-2 fade-in-up" key={index} style={{ animationDelay: `${index * 100}ms` }}>
                <Link href={`/${post.slug}`}>
                  <strong>{post.title}</strong>
                </Link>
                <p>{post.location}</p>
              </div>
            ))
          )}
        </div>
        <div>
          <p>
            Instagram: <a href="https://www.instagram.com/cuatro__dos/" className="underline">cuatrodos</a>
          </p>
          <p>
            Tiktok: <a href="https://www.tiktok.com/@cuatro__dos" className="underline">cuatrodos</a>
          </p>
          <p>
            Correo: <a href={`mailto:${email}`} className="underline">{email}</a>
          </p>
        </div>
      </div>
      <div className="max-w-full">
        {imagesLoading ? (
          <div className="animate-pulse text-gray-400">Cargando imágenes...</div>
        ) : ( images.map((image, i) => (
              <Image
                key={i}
                src={image.image_url}
                alt={`Home page image ${i}`}
                width={1047}
                height={640}
                className="mb-4"
                placeholder="blur"
                blurDataURL={image.image_blur}
              />
            ))
        )}
      </div>    </div>
    <footer className="text-lg text-black dark:text-white mt-10 text-center">
      Diseño por Rodolfo Castillo y Mariano Piña<br />
      echale ganas :)
    </footer>
    </>
  );
}
