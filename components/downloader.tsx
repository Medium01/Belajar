"use client";

import { useState } from "react";
import { Search, Loader2, Download, Video, Music, AlertCircle } from "lucide-react";
import * as motion from "motion/react-client";

interface Format {
  format_id: string;
  quality: string;
  resolution?: string;
  ext: string;
  file_size_mb?: number;
  vcodec?: string;
  acodec?: string;
}

interface Metadata {
  title: string;
  thumbnail_url: string;
  duration: number;
  uploader: string;
  video_formats: Format[];
  audio_formats: Format[];
}

export default function Downloader() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [downloadingFormatId, setDownloadingFormatId] = useState<string | null>(null);

  const fetchMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setMetadata(null);

    try {
      const res = await fetch("/api/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch video information");
      }

      setMetadata(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (format: Format) => {
    if (!metadata) return;
    
    setDownloadingFormatId(format.format_id);
    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          format_id: format.format_id,
          format: format.ext,
          title: metadata.title,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to get download link");
      }

      // Trigger download
      const a = document.createElement("a");
      a.href = data.downloadLink;
      a.target = "_blank";
      // Using rel="noopener noreferrer" for security when opening new tabs
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err: any) {
      alert(err.message || "An error occurred while downloading");
    } finally {
      setDownloadingFormatId(null);
    }
  };

  return (
    <div className="w-full space-y-8">
      {/* Search Form */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-500"></div>
        <form onSubmit={fetchMetadata} className="relative flex items-center bg-[#16161d] border border-white/10 rounded-2xl p-2 shadow-2xl">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste video URL here (TikTok, YouTube, IG...)"
            className="flex-1 bg-transparent border-none focus:ring-0 px-6 py-4 text-gray-200 placeholder-gray-500 font-medium w-full focus:outline-none"
            required
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 sm:px-8 py-4 rounded-xl font-bold transition-all flex items-center space-x-2 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{loading ? "Fetching..." : "Fetch Data"}</span>
            {!loading && <Search className="w-4 h-4 hidden sm:block" />}
            {loading && <Loader2 className="w-4 h-4 animate-spin hidden sm:block" />}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-500/10 text-red-400 rounded-2xl flex items-start gap-3 border border-red-500/20"
        >
          <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </motion.div>
      )}

      {/* Results Area */}
      {metadata && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 flex flex-col md:grid md:grid-cols-12 gap-6 bg-white/[0.03] border border-white/5 p-6 rounded-3xl backdrop-blur-sm shadow-xl"
        >
          {/* Thumbnail */}
          <div className="col-span-12 md:col-span-5">
            <div className="relative rounded-2xl overflow-hidden aspect-video shadow-lg ring-1 ring-white/10">
              <img
                src={metadata.thumbnail_url}
                alt={metadata.title || "Video thumbnail"}
                className="w-full h-full object-cover grayscale-[0.2]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-4">
                {metadata.duration > 0 && (
                  <span className="text-xs font-bold bg-black/60 px-2 py-1 rounded w-fit mb-2 text-white">
                    {Math.floor(metadata.duration / 60)}:{(metadata.duration % 60).toString().padStart(2, '0')}
                  </span>
                )}
                <h3 className="text-sm font-semibold line-clamp-2 text-white">{metadata.title}</h3>
                {metadata.uploader && (
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-bold">
                    @{metadata.uploader}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Details & Formats */}
          <div className="col-span-12 md:col-span-7 flex flex-col justify-between space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center space-x-3">
                <div className="text-indigo-400">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Formats</p>
                  <p className="text-sm font-mono text-white">{metadata.video_formats.length + metadata.audio_formats.length} Available</p>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center space-x-3">
                <div className="text-indigo-400">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Status</p>
                  <p className="text-sm font-mono text-white">Ready</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
              {metadata.video_formats?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Video</h4>
                  {metadata.video_formats.map((fmt) => (
                    <FormatRow
                      key={fmt.format_id}
                      format={fmt}
                      isDownloading={downloadingFormatId === fmt.format_id}
                      onDownload={() => handleDownload(fmt)}
                    />
                  ))}
                </div>
              )}

              {metadata.audio_formats?.length > 0 && (
                <div className="space-y-2 mt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Audio</h4>
                  {metadata.audio_formats.map((fmt) => (
                    <FormatRow
                      key={fmt.format_id}
                      format={fmt}
                      isDownloading={downloadingFormatId === fmt.format_id}
                      onDownload={() => handleDownload(fmt)}
                    />
                  ))}
                </div>
              )}
            </div>
            
            {metadata.video_formats?.[0] && (
               <button
                 onClick={() => handleDownload(metadata.video_formats[0])}
                 disabled={downloadingFormatId !== null}
                 className="w-full bg-white text-black py-3 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-white/5 hover:bg-gray-200 transition-colors disabled:opacity-50"
               >
                 {downloadingFormatId === metadata.video_formats[0].format_id ? (
                   <Loader2 className="w-4 h-4 animate-spin" />
                 ) : (
                   <Download className="w-4 h-4" />
                 )}
                 <span>Download Best Quality</span>
               </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function FormatRow({
  format,
  isDownloading,
  onDownload,
}: {
  format: Format;
  isDownloading: boolean;
  onDownload: () => void;
}) {
  return (
    <button
      onClick={onDownload}
      disabled={isDownloading}
      className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 transition-all group disabled:opacity-50 disabled:cursor-not-allowed text-left"
    >
      <span className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">
        {format.ext.toUpperCase()} • {format.quality || format.resolution || "Auto"} {format.vcodec ? `(${format.vcodec})` : ""}
      </span>
      <span className="text-xs text-indigo-400 font-bold flex items-center gap-2">
        {format.file_size_mb && <span className="uppercase opacity-60 font-mono hidden sm:inline">{format.file_size_mb} MB</span>}
        {isDownloading ? <Loader2 className="w-3 h-3 animate-spin" /> : "DOWNLOAD"}
      </span>
    </button>
  );
}
