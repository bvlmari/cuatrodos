"use client";
import { usePosts } from "../hooks/usePosts";
import { Post } from "../types";
import { useState, useRef } from "react";
import ConfirmModal from "../components/ConfirmModal";
import NewPostModal from "../components/NewPostModal";
import PostPreview from "../components/PostPreview";

export default function AdminPanel() {
    const { posts, loading, refetch, createPost, updatePost } = usePosts();
    const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
    const [isDesktop, setIsDesktop] = useState(true);
    const [showConfirm, setShowConfirm] = useState(false);
    const [postToDelete, setPostToDelete] = useState<Post | null>(null);
    const [showNewPostModal, setShowNewPostModal] = useState(false);
    const [title, setTitle] = useState("");
    const [location, setLocation] = useState("");
    const [urls, setUrls] = useState([""]);
    const [caption, setCaption] = useState("");
    const [update, setUpdate] = useState(false);
    const [id, setId] = useState(0);

    function onDeleteClick(post: Post) {
        setPostToDelete(post);
        setShowConfirm(true);
    }

    function onNewPostClick(post?: Post) {
        setUpdate(!!post);
        if (post) {
            setId(post.id);
            setTitle(post.title);
            setLocation(post.location);
            setCaption(post.caption);
            setUrls(post.images.split(","));
        } else {
            setTitle("");
            setLocation("");
            setCaption("");
            setUrls([""]);
        }
        setShowNewPostModal(true);
    }

    async function handleDelete(id: number) {
        const res = await fetch(`/api/sheet/delete?id=${id}`, { method: "DELETE" });
        const data = await res.json();
        if (data.success) {
            setShowConfirm(false)
            refetch();
        } else {
            alert("Error deleting post: " + (data.error || "Unknown error"));
        }
    }

    return (
        <>
            <div className="flex justify-between mb-4">
                <h2 className="text-2xl font-bold mb-4">Momentos capturados</h2>
                <button
                    className="text-xl mb-2 px-4 py-1 font-bold hover:underline"
                    onClick={() => setIsDesktop((v) => !v)}
                >
                    {isDesktop ? "Mobile View" : "Desktop View"}
                </button>
            </div>
            <div className="flex justify-between gap-4">
                <div className="relative flex-col w-full max-w-4xl">
                    {showNewPostModal && <NewPostModal update={update} title={title} setTitle={setTitle} location={location} setLocation={setLocation} caption={caption} setCaption={setCaption} urls={urls} setUrls={setUrls} onCancel={() => setShowNewPostModal(false)} onSubmit={() => createPost(title, location, caption, urls)} onUpdate={() => updatePost(id, title, location, caption, urls)}/>}
                    {loading ? (
                        <div className="animate-pulse text-gray-400">Cargando posts...</div>
                    ) : (
                        posts.map((post: Post, index) => (
                            <div
                                className="grid grid-cols-[minmax(180px,1fr)_minmax(120px,1fr)_auto_auto] items-center gap-4 mb-2 fade-in-up cursor-pointer"
                                key={index}
                                style={{ animationDelay: `${index * 100}ms` }}
                                onClick={() => setSelectedSlug(post.slug)}
                            >
                                <a href={post.slug} className="font-bold h-full flex items-center" onClick={e => e.preventDefault()}>{post.title}</a>
                                <p className="h-full flex items-center">{post.location}</p>
                                <button className="outline px-4 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-900" onClick={e => {e.stopPropagation(); onNewPostClick(post)}}>Editar</button>
                                <button className="outline outline-red-500 px-4 py-2 rounded hover:bg-red-200 dark:hover:bg-red-900" onClick={e => { e.stopPropagation(); onDeleteClick(post); }}>Descansar</button>
                            </div>
                        ))
                    )}
                    {showConfirm && postToDelete && <ConfirmModal
                        postName={postToDelete?.title}
                        onConfirm={() => handleDelete(postToDelete.id)}
                        onCancel={() => setShowConfirm(false)}
                    />}
                    <button className="mt-4 hover:underline font-bold" onClick={() => onNewPostClick()}>Agregar nuevo momento</button>

                </div>
                <div 
                    className="outline rounded w-4xl flex items-center justify-center"
                    style={{ width: isDesktop ? 1400 : 430,
                        height: isDesktop ? 600 : 800,
                        transition: "width 0.3s, height 0.3s"
                     }}
                >
                    {showNewPostModal 
                        ? <PostPreview title={title} urls={urls} caption={caption} />
                        : selectedSlug 
                            ? <iframe src={selectedSlug} title="Vista previa del post" className="w-full h-full"/>
                            : <p className="text-black dark:text-white">Selecciona un momento para verlo</p>
                    }
                </div>
            </div>
        </>
    );
}