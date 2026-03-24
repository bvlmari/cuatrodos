"use client";
import { useEffect, useState, useCallback } from "react";
import { Post } from "../types";
export function usePosts() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        const res = await fetch("/api/sheet/read");
        const data = await res.json();
        if (data.values) {
            const posts = data.values.slice(1).map((row: string[]) => ({
                id: row[0],
                title: row[1],
                slug: row[2],
                location: row[3],
                images: row[4],
                caption: row[5],
            }));
            setPosts(posts);
        }
        setLoading(false);
    }, []);

    const createPost = useCallback(async (title: string, location: string, caption: string, urls: string[]) => {
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        const images = urls.filter(Boolean).join(",");
        const id = Date.now();
        const row = [id, title, slug, location, images, caption];
        const res = await fetch("/api/sheet/write", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ row }),
        });
        const data = await res.json();
        if (data.success) {
            await fetchPosts();
        } else {
            throw new Error(data.error ?? "Error al crear el momento");
        }
    }, [fetchPosts]);

    const updatePost = useCallback(async (id: number, title: string, location: string, caption: string, urls: string[]) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const images = urls.filter(Boolean).join(",");
    const row = [id, title, slug, location, images, caption];
    const res = await fetch(`/api/sheet/update?id=${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row }),
    });
    const data = await res.json();
    if (data.success) {
        await fetchPosts();
    } else {
        throw new Error(data.error ?? "Error al actualizar el momento");
    }
    }, [fetchPosts]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    return { posts, loading, refetch: fetchPosts, createPost, updatePost };
}