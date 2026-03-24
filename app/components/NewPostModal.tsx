import { useState, useRef } from "react";

export default function ConfirmModal({ update, title, setTitle, location, setLocation, caption, setCaption, urls, setUrls, onCancel, onSubmit, onUpdate } : { update: boolean; title: string; setTitle: (title: string) => void; location: string; setLocation: (location: string) => void; caption: string; setCaption: (caption: string) => void; urls: string[]; setUrls: (urls: string[]) => void; onCancel: () => void; onSubmit: () => Promise<void>; onUpdate: () => Promise<void> }) {
    const urlsContainerRef = useRef<HTMLDivElement>(null);

    const handleUrlChange = (idx: number, value: string) => {
        const newUrls = [...urls];
        newUrls[idx] = value;
        setUrls(newUrls);
    };

    const addUrl = () => {
        setUrls([...urls, ""]);
        setTimeout(() => {
            if (urlsContainerRef.current) {
            urlsContainerRef.current.scrollTop = urlsContainerRef.current.scrollHeight;
            }
        }, 0); // Wait for DOM update
    };

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const resetForm = () => {
        setTitle("");
        setLocation("");
        setCaption("");
        setUrls([""]);
        setError(null);
    }

    const handleSubmit = async () => {
        setSubmitting(true);
        setError(null);
        try {
            await onSubmit();
            resetForm();
            onCancel();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Error desconocido");
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async () => {
        setSubmitting(true);
        setError(null);
        try {
            await onUpdate();
            resetForm();
            onCancel();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Error desconocido");
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        resetForm();
        onCancel();
    }
    return (
        <div className="absolute z-50 w-full max-w-4xl">
            <div className="bg-white dark:bg-black p-8 rounded outline shadow-lg w-full">
                <h2 className="text-xl mb-4">Nuevo momento</h2>
                <input className="w-full p-2 mb-4 border-b border-gray-400 focus:outline-none bg-transparent" placeholder="Nombre del momento" value={title} onChange={(e) => setTitle(e.target.value)}/>
                <input className="w-full p-2 mb-4 border-b border-gray-400 focus:outline-none bg-transparent" placeholder="Ubicación del momento" value={location} onChange={(e) => setLocation(e.target.value)}/>
                <input className="w-full p-2 mb-4 border-b border-gray-400 focus:outline-none bg-transparent" placeholder="Descripción del momento" value={caption} onChange={(e) => setCaption(e.target.value)}/>
                <div ref={urlsContainerRef} className="max-h-40 overflow-y-auto mb-2">
                    {urls.map((url, idx) => (
                    <div key={idx} className="flex items-center mb-2 pr-6">
                        <input
                        className="w-full p-2 border-b border-gray-400 focus:outline-none bg-transparent"
                        placeholder={`URL del momento capturado ${idx + 1}`}
                        value={url}
                        onChange={e => handleUrlChange(idx, e.target.value)}
                        />
                        {urls.length > 1 && (
                        <button
                            type="button"
                            className="ml-2 text-xl text-red-500 hover:text-red-700"
                            onClick={() => setUrls(urls.filter((_, i) => i !== idx))}
                        >
                            –
                        </button>
                        )}
                    </div>
                    ))}
                </div>
                <button
                type="button"
                className="text-2xl text-gray-600 hover:text-black mb-4"
                onClick={addUrl}
                >
                +
                </button>
                {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
                <div className="flex gap-4 justify-end">
                    <button className="outline outline-red-500 px-4 py-2 rounded hover:bg-red-200 dark:hover:bg-red-900" onClick={handleClose} disabled={submitting}>Cancelar</button>
                    {update ? (
                        <button className="outline px-4 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-900 disabled:opacity-50" onClick={handleUpdate} disabled={submitting}>
                            {submitting ? "Actualizando..." : "Actualizar momento"}
                        </button>
                    ) : (
                        <button className="outline px-4 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-900 disabled:opacity-50" onClick={handleSubmit} disabled={submitting}>
                            {submitting ? "Creando..." : "Crear momento"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}