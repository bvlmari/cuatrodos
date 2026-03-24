export async function fetchPostBySlug (slug: string) {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/sheet/read?slug=${slug}`);
    const data = await res.json();
    return data;
}