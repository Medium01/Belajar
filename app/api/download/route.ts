import { NextRequest, NextResponse } from "next/server";

const h = {
  origin: "https://www.everyvideo.app",
  referer: "https://www.everyvideo.app/",
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
};

export async function POST(req: NextRequest) {
  try {
    const { url, format_id, format, title } = await req.json();

    const startRes = await fetch("https://api.everyvideo.app/api/dl/start", {
      method: "POST",
      headers: { ...h, "content-type": "application/json" },
      body: JSON.stringify({ url, format_id, format, title })
    }).then(r => r.json());

    if (!startRes.job_id) {
       return NextResponse.json({ error: "Failed to start download job" }, { status: 500 });
    }

    const { job_id } = startRes;

    const r = await fetch(`https://api.everyvideo.app/api/dl/${job_id}/download`, {
      headers: h,
      redirect: "manual"
    });

    const downloadLink = r.headers.get("location") || r.url;

    return NextResponse.json({ downloadLink });
  } catch (error: any) {
    console.error("Download error:", error);
    return NextResponse.json({ error: "Failed to get download link." }, { status: 500 });
  }
}
