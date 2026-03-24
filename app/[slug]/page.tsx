import { notFound } from "next/navigation";
import Post from "../components/Post";
import { fetchPostBySlug } from "../utils/fetchPost";
export default async function PostPage({ params } : { params: Promise<{ slug: string }> }){
    const resolvedParams = await params;
    const post = await fetchPostBySlug(resolvedParams.slug);
    if (!post || post.error) return notFound();
    return <Post post={post} />;
}