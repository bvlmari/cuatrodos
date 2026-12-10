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

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    return { posts, loading, refetch: fetchPosts };
}