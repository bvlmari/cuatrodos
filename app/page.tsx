import Image from "next/image";

export default function Home() {
  return (
    <>
      <div className="py-8 px-20 min-h-screen bg-white dark:bg-black">
        <div className="flex items-end justify-between text-black dark:text-white mb-8">
          <h1 className="text-4xl">
            cuatrodos
          </h1>
          <p className="items-start">fotografia y video</p>
        </div>
        <div className="max-w-150">
          <p className="text-lg mb-10">
            <strong>cuatrodos</strong> es un proyecto de fotografia y video enfocado en arquitectura y
            fotgrafía urbana, basado en <strong>Baja California</strong>.
          </p>
          <p className="text-lg">
            Dirigido por el Arquitecto y Fotógrafo <strong>Rodolfo López Castillo</strong>
          </p>
        </div>
      </div>

    </>
  );
}
