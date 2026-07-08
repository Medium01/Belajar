import Downloader from "@/components/downloader";
import { DownloadCloud } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col items-center">
      {/* Header/Nav */}
      <header className="w-full bg-white border-b border-gray-100 py-4 px-6 flex items-center justify-center sm:justify-start">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 shadow-indigo-200 shadow-sm">
            <DownloadCloud className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900">
            Omni<span className="text-indigo-600">Save</span>
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-6 py-12 md:py-24">
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 font-display">
            Download Any Video, <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-500">
              Fast & Free.
            </span>
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            Save videos from TikTok, Instagram, YouTube, X, and 100+ other platforms in the highest quality possible. No watermark, no limits.
          </p>
        </div>

        <Downloader />
      </main>

      {/* Footer */}
      <footer className="w-full py-8 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} OmniSave. All rights reserved.</p>
        <p className="mt-2 text-xs opacity-75">
          By using our service you accept our Terms of Service and Privacy Policy.
        </p>
      </footer>
    </div>
  );
}
