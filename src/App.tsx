/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";

function VideoSection() {
  const [isOpen, setIsOpen] = useState(false);

  // Ganti nama file di bawah sesuai dengan file video yang Anda simpan di src/assets/Video/
  const videoSrc = "/src/assets/Video/video-perumahan.mp4";

  return (
    <section className="my-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Video Header / Tombol Buka-Tutup */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gray-900 text-white rounded-xl text-xl font-semibold hover:bg-gray-800 transition-colors"
        >
          <span>Video</span>
          <span className={`text-2xl font-bold transition-transform ${isOpen ? "rotate-180" : ""}`}>
            ▼
          </span>
        </button>

        {/* Konten Video */}
        {isOpen && (
          <div className="mt-4 bg-gray-900 rounded-xl p-4 border border-gray-700">
            <video
              controls
              autoPlay
              muted
              playsInline
              className="w-full h-auto rounded-lg bg-black"
              poster=""
            >
              <source src={videoSrc} type="video/mp4" />
              Browser Anda tidak mendukung pemutaran video.
            </video>
            <p className="mt-2 text-sm text-gray-400 text-center">
              Video Perumahan Subsidi Bumi Indah Lestari 2
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default function App() {
  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <VideoSection />
    </div>
  );
}
