'use client';
import { useEffect, useState } from "react";
import Image from "next/image";
import AdminModal from "./components/AdminModal";

type Post = {
  title: string;
  href: string;
  location: string;
  images: string;
};

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const clickTimeout = 3000; // 3 seconds
  const emailUser = "cuatrodos.contacto";
  const emailDomain = "gmail.com";
  const email = `${emailUser}@${emailDomain}`;

  useEffect(() => {
    if (clickCount === 1) {
      const timer = setTimeout(() => setClickCount(0), clickTimeout);
      return () => clearTimeout(timer);
    }
    if (clickCount >= 2) {
      setShowAdminModal(true);
      setClickCount(0);
    }
  }, [clickCount]);

  useEffect(() => {
    fetch("/api/sheet/read")
      .then((res) => res.json())
      .then((data) => {
        if (data.values) {
          const posts = data.values.slice(1).map((row: string[]) => ({
            title: row[0],
            href: row[1],
            location: row[2],
            images: row[3]
          }));
          setPosts(posts);
        }
        setLoading(false);
      });
  }, []);
  return (
    <div className="py-8 px-35 min-h-screen bg-white dark:bg-black">
      <div className="flex items-end justify-between text-black dark:text-white mb-8">
        <a href="/">
          <h1 className="text-4xl">
            cuatrodos
          </h1>
        </a>
        <p
          onClick={() => setClickCount((c) => c + 1)}
          title=""
        >
          fotografia y video
        </p>
      </div>
      {showAdminModal && (
        <AdminModal onClose={() => setShowAdminModal(false)} />
      )}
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
                  <a href={post.href}><strong>{post.title}</strong></a>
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
        <div>
          {Array.from({ length: 9 }).map((_, i) => (
            <Image
              key={i}
              src={`/cdCinetecaNacional1.webp`}
              alt={`Description of image ${i + 1}`}
              width={1047}
              height={640}
              className="mb-4"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
