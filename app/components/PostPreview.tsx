import { getDriveDirectUrl } from "../utils/drive";

const DRIVE_URL_PATTERN = /\/file\/d\/[a-zA-Z0-9_-]+/;

export default function PostPreview({ title, urls, caption }: { title: string; urls: string[]; caption: string }) {
    const previewUrls = urls
        .filter(url => DRIVE_URL_PATTERN.test(url))
        .map(url => `/api/fetch-image?url=${encodeURIComponent(getDriveDirectUrl(url))}`);

    return (
        <div className="flex flex-col items-start mb-2 fade-in-up w-full h-full p-4 overflow-auto">
            <p className="mb-4"><strong>{title}</strong></p>
            <p className="mb-4">{caption}</p>
            {previewUrls.length === 0 ? (
                <p className="text-gray-400 text-sm">Ingresa una URL de Google Drive para previsualizar</p>
            ) : (
                previewUrls.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        key={i}
                        src={src}
                        alt={`Imagen ${i + 1}`}
                        className="mb-4 max-w-full rounded"
                    />
                ))
            )}
        </div>
    );
}