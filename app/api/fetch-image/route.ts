import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");

  if (!url) {
    return new NextResponse("Missing url parameter", { status: 400 });
  }

  // SSRF guard: only allow Google Drive URLs
  if (!url.startsWith("https://drive.google.com/")) {
    return new NextResponse("Only Google Drive URLs are allowed", { status: 403 });
  }

  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) {
    return new NextResponse("Failed to fetch image", { status: res.status });
  }

  const contentType = res.headers.get("content-type") ?? "image/jpeg";
  const buffer = await res.arrayBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
