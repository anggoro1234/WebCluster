/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";

function VideoSection() {
  const [isOpen, setIsOpen] = useState(true);
  const [hasError, setHasError] = useState(false);

  const videoSrc = "/src/assets/Video/Looping.mp4";
  const posterSrc = "/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg";

  return (
    <section className="my-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between px-5 py-4 bg-white text-slate-900 border border-slate-200 rounded-xl text-xl font-semibold hover:bg-slate-50 transition-colors shadow-sm"
        >
          <span>Video Kawasan</span>
          <span className={`text-lg font-bold transition-transform ${isOpen ? "rotate-180" : ""}`}>
            ▼
          </span>
        </button>

        {isOpen && (
          <div className="mt-4 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
            {hasError ? (
              <div className="aspect-video w-full rounded-lg bg-slate-100 flex flex-col items-center justify-center p-6 text-center text-slate-700">
                <strong className="text-base font-semibold">Video Kawasan Bumi Indah Lestari 2</strong>
                <span className="mt-1 text-sm text-slate-500">
                  Video belum dapat diputar saat ini. Silakan periksa kembali file video di src/assets/Video/Looping.mp4.
                </span>
              </div>
            ) : (
              <video
                controls
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="w-full aspect-video object-cover rounded-lg bg-slate-900"
                poster={posterSrc}
                onError={() => setHasError(true)}
              >
                <source src={videoSrc} type="video/mp4" onError={() => setHasError(true)} />
                Browser Anda tidak mendukung pemutaran video.
              </video>
            )}
            <p className="mt-3 text-sm text-slate-600 text-center">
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
    <div className="bg-[#F7F8F6] text-slate-900 min-h-screen py-6">
      <VideoSection />
    </div>
  );
}
