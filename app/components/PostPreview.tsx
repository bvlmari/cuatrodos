import Image from "next/image"

export default function PostPreview({title, urls} : {title: string, urls: string[]}) {
    return (
        <div className="flex flex-col items-start justify-between mb-2 fade-in-up w-full h-full">
            <p className="mb-4"><strong>{title}</strong></p>
            {Array.from({ length: 9 }).map((_, i) => (
                <Image
                key={i}
                src={`/cdCinetecaNacional1.webp`}
                alt={`Description of image ${i + 1}`}
                width={300}
                height={640}
                className="mb-4"
                />
            ))}
        </div>
    )
}