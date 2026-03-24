import { getDriveDirectUrl } from "../utils/drive";
import type { Post } from "../types";

const DRIVE_URL_PATTERN = /\/file\/d\/[a-zA-Z0-9_-]+/;

export default function Post({ post } : { post: Post }) {
    const imageUrls = post.images
            .split(",")
            .filter(url => DRIVE_URL_PATTERN.test(url))
            .map(url => `/api/fetch-image?url=${encodeURIComponent(getDriveDirectUrl(url))}`);
    return (
        <div className="max-w-180 text-xl">
            <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
            <p className="mb-10">{post.caption}</p>
            {imageUrls && imageUrls.map((img, index) => (
                <img key={index} src={img} alt={`Image ${index + 1}`} className="mb-4" />
            ))}
        </div>
    );
}