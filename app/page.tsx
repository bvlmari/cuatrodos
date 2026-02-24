import Image from "next/image";

export default function Home() {
  const locations = [
    { text: "Cineteca Nacional Chapultepec", href: "/path/here/on/site", city: "Ciudad de Mexico" },
    { text: "Cineteca Nacional de México", href: "/path/here/on/site", city: "Ciudad de Mexico" },
    { text: "Digizine 001 \"la capital\"", href: "/path/here/on/site", city: "Ciudad de Mexico" },
    { text: "Documentación de obra para Constructora DYCA", href: "/path/here/on/site", city: "Tijuana, BC" },
    { text: "R.O.M.A estudios", href: "/path/here/on/site", city: "Monterrey, NL" },
    { text: "Consultorio de injerto capilar por Border Arquitectos", href: "/path/here/on/site", city: "Tijuana, BC" },
    { text: "Casa de las Ideas", href: "/path/here/on/site", city: "Tijuana, BC" },
    { text: "Mirador Salsipuedes", href: "/path/here/on/site", city: "Ensenada, BC" },
    { text: "la capital siempre nos trata bien", href: "/path/here/on/site", city: "Ciudad de Mexico" },
  ];
  const emailUser = "cuatrodos.contacto";
  const emailDomain = "gmail.com";
  const email = `${emailUser}@${emailDomain}`;
  return (
    <div className="py-8 px-35 min-h-screen bg-white dark:bg-black">
      <div className="flex items-end justify-between text-black dark:text-white mb-8">
        <h1 className="text-4xl">
          cuatrodos
        </h1>
        <p>fotografia y video</p>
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
            {locations.map((location, index) => (
              <div className="flex justify-between mb-2" key={index}>
                <a href={location.href}><strong>{location.text}</strong></a>
                <p>{location.city}</p>
              </div>
            ))}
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
