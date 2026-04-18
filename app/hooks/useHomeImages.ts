"use client";
import { useEffect, useState, useCallback } from "react";

export function useHomeImages() {
    const [loading, setLoading] = useState(true);
    const [images, setImages] = useState<{ id: string; image_url: string; order: string; image_blur: string }[]>([]);

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        const res = await fetch("/api/sheet/home-images");
        const data = await res.json();
        if (data) {
            setImages(data);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    return { images, loading, refetch: fetchPosts };
}