/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import "../script.js";

export default function App() {
  const [videoFailed, setVideoFailed] = useState(false);
  const [brickReady, setBrickReady] = useState(false);

  const videoFailedRef = useRef(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  const videoSrc = "/src/assets/Video/Looping.mp4";
  const fallbackPoster = "/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg";

  useEffect(() => {
    videoFailedRef.current = videoFailed;
  }, [videoFailed]);

  useEffect(() => {
    const createController = window.PropertyEngine?.createBrickTextController;
    const controller =
      typeof createController === "function"
        ? createController({
            sectionEl: sectionRef.current,
            stageEl: stageRef.current,
            canvasEl: canvasRef.current,
            headingEl: headingRef.current,
            text: "PANGESTU PROPERTI",
            durationMs: 1800,
            onReady: setBrickReady,
          })
        : null;

    const sectionEl = sectionRef.current;
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let heroInView = true;

    const syncMedia = () => {
      if (!heroInView) {
        controller?.pause?.();
      }
      const videoEl = videoRef.current;
      if (!videoEl || videoFailedRef.current) return;
      const shouldPlay =
        !reducedMotion && heroInView && document.visibilityState !== "hidden";
      if (shouldPlay) {
        if (videoEl.paused) {
          videoEl.play().catch(() => {});
        }
      } else if (!videoEl.paused) {
        videoEl.pause();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (sectionEl && typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting !== heroInView) {
            heroInView = entry.isIntersecting;
            syncMedia();
          }
        },
        { threshold: 0.02 }
      );
      observer.observe(sectionEl);
    }

    document.addEventListener("visibilitychange", syncMedia);
    syncMedia();

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncMedia);
      controller?.destroy();
    };
  }, []);

  return (
    <main className="bg-[#F7F8F6] text-slate-900 min-h-screen">
      <style>{`
        @keyframes appTextZoomInOut {
          0% { opacity: 0; transform: translate3d(0, 12px, 0) scale3d(0.88, 0.88, 1); }
          62% { opacity: 1; transform: translate3d(0, -1px, 0) scale3d(1.035, 1.035, 1); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale3d(1, 1, 1); }
        }
        .app-zoom-in-out {
          animation: appTextZoomInOut 1050ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .app-zoom-in-out { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* Section 1: Full-Viewport Looping Video Background */}
      <section
        ref={sectionRef}
        className="relative w-full h-screen min-h-[580px] overflow-hidden flex items-center justify-center text-center bg-[#0B1220] text-white px-6"
      >
        <img
          src={fallbackPoster}
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {!videoFailed && (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={fallbackPoster}
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={videoSrc} type="video/mp4" onError={() => setVideoFailed(true)} />
          </video>
        )}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at center, rgba(10,15,28,0.42) 0%, rgba(10,15,28,0.68) 75%, rgba(10,15,28,0.82) 100%)",
          }}
        />

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={
            brickReady
              ? "block absolute inset-0 z-20 w-full h-full pointer-events-none select-none"
              : "hidden"
          }
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center">
          <div
            ref={stageRef}
            role="button"
            tabIndex={0}
            aria-label="PANGESTU PROPERTI (tekan tahan dan geser untuk menarik blok bata)"
            className={`relative z-30 w-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-white/75 rounded-lg select-none ${
              brickReady ? "cursor-grab active:cursor-grabbing touch-none" : ""
            }`}
          >
            <h1
              ref={headingRef}
              className={
                brickReady
                  ? "sr-only"
                  : "text-3xl sm:text-5xl md:text-7xl font-extrabold uppercase tracking-[0.18em] text-white drop-shadow-lg"
              }
            >
              PANGESTU PROPERTI
            </h1>
          </div>

          <p
            className="app-zoom-in-out mt-4 font-mono text-xs sm:text-sm tracking-[0.32em] uppercase text-white/80"
            style={{ animationDelay: "260ms" }}
          >
            PERUMAHAN SUBSIDI · BOGOR
          </p>
          <p
            className="app-zoom-in-out mt-4 max-w-xl text-sm sm:text-base text-white/90"
            style={{ animationDelay: "420ms" }}
          >
            Rumah siap huni minim renovasi, dapur sudah tertutup, DP Rp 0 · 10 menit ke Kampus IPB.
          </p>
        </div>

        <a
          href="#ringkasan"
          className="app-zoom-in-out absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 text-white/85 hover:text-white"
          style={{ animationDelay: "620ms" }}
        >
          <span className="font-mono text-[11px] tracking-[0.28em] uppercase">Scroll</span>
          <span className="w-px h-7 bg-gradient-to-b from-white/85 to-white/15" />
        </a>
      </section>

      {/* Section 2: Perumahan Subsidi Bumi Indah Lestari 2 */}
      <section id="ringkasan" className="py-16 px-6 max-w-6xl mx-auto">
        <p className="app-zoom-in-out text-sm font-semibold text-emerald-700 mb-3">
          Ciampea, Bogor · 10 Menit ke Kampus IPB · KPR Subsidi FLPP
        </p>
        <h2 className="app-zoom-in-out text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
          PERUMAHAN SUBSIDI BUMI INDAH LESTARI 2
        </h2>
        <p className="app-zoom-in-out mt-4 text-lg text-slate-700 max-w-2xl">
          Rumah siap huni di Ciampea, Bogor. Dapur sudah tertutup, ada dak toren, dan tanpa uang muka (DP Rp 0).
        </p>
      </section>
    </main>
  );
}
