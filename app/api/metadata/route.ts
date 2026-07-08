import { NextRequest, NextResponse } from "next/server";

const h = {
  origin: "https://www.everyvideo.app",
  referer: "https://www.everyvideo.app/",
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
};

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const m = await fetch(`https://api.everyvideo.app/api/metadata/preview?url=${encodeURIComponent(url)}`, { headers: h }).then(r => r.json());

    if (m.error || !m.title) {
      return NextResponse.json({ error: m.error || "Could not fetch metadata for this URL. Ensure it's a valid public video link." }, { status: 400 });
    }

    return NextResponse.json(m);
  } catch (error: any) {
    console.error("Metadata error:", error);
    return NextResponse.json({ error: "Failed to fetch metadata. Please check the URL." }, { status: 500 });
  }
}
