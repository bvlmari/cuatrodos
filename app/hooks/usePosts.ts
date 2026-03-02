"use client";
import { useEffect, useState } from "react";
import { Post } from "../types";
export function usePosts() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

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

    return { posts, loading };
}