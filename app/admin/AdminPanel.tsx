"use client";
import { usePosts } from "../hooks/usePosts";
import { Post } from "../types";

 export default function AdminPanel() {
        const { posts, loading } = usePosts();
        return (
            <>
                <h2 className="text-2xl font-bold mb-4">Momentos capturados</h2>
                <div className="flex justify-between gap-4">
                    <div className="flex-col w-4xl">
                        {loading ? (
                            <div className="animate-pulse text-gray-400">Cargando posts...</div>
                            ) : (posts.map((post: Post, index) => (
                                <div className="flex justify-between mb-2 fade-in-up" key={index} style={{ animationDelay: `${index * 100}ms` }}>
                                    <a href={post.href}><strong>{post.title}</strong></a>
                                    <p>{post.location}</p>
                                    <button className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-900 mb-4">Editar</button>
                                    <button className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-900 mb-4">Eliminar</button>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="bg-red-500 w-4xl">
                        <p>lol</p>
                    </div>
                </div>
            </>
        );
 }