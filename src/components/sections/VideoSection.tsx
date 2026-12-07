import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import './VideoSection.css';

export interface VideoCardItem {
  id: string;
  category: 'tour' | 'akses' | 'promo';
  categoryLabel: string;
  metaLabel: string;
  duration: string;
  title: string;
  description: string;
  video_url?: string;
  fallbackImage: string;
  localFallbackImage?: string;
  modalTitle: string;
  modalDesc: string;
  modalSpecs: string[];
}

export const DEFAULT_VIDEO_CARDS: VideoCardItem[] = [
  {
    id: 'card-1',
    category: 'tour',
    categoryLabel: 'House Tour',
    metaLabel: 'Tipe 30/60 • Ciampea',
    duration: '00:45',
    title: 'House Tour Tipe 30/60',
    description:
      'Intip interior modern minimalis dengan pencahayaan alami maksimal dan tata ruang lega.',
    video_url: '',
    fallbackImage:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    localFallbackImage: '/src/assets/images/house_type_30_60_1796268373465.jpg',
    modalTitle: 'House Tour Tipe 30/60 – Bumi Indah Lestari 2',
    modalDesc:
      'Tinjau langsung tata ruang efisien dengan 2 kamar tidur, ruang tamu lega, dan plafon tinggi yang memaksimalkan sirkulasi udara alami di kawasan Ciampea, Bogor.',
    modalSpecs: [
      'Luas Bangunan 30 m² / Tanah 60 m²',
      '2 Kamar Tidur & 1 Kamar Mandi',
      'Carport Luas & Taman Depan Asri',
      'Rangka Atap Baja Ringan & Dinding Double',
    ],
  },
  {
    id: 'card-2',
    category: 'akses',
    categoryLabel: 'Lingkungan & Akses',
    metaLabel: 'Lokasi Strategis • Bogor',
    duration: '00:38',
    title: 'Akses Dekat Kampus IPB & Tol',
    description:
      'Mobilitas harian super praktis dekat kawasan pendidikan IPB Dramaga dan akses transportasi utama.',
    video_url: '',
    fallbackImage:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    localFallbackImage: '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
    modalTitle: 'Akses Strategis Dekat Kampus IPB & Tol BORR',
    modalDesc:
      'Lokasi emas di Ciampea, Bogor dengan konektivitas cepat menuju Kampus IPB Dramaga, akses Tol Lingkar Luar Bogor, serta fasilitas pendidikan dan kesehatan.',
    modalSpecs: [
      '± 15 Menit ke Kampus IPB Dramaga',
      'Akses Mudah Menuju Tol BORR & Stasiun Bogor',
      'Dekat RSUD Leuwiliang & Pusat Perbelanjaan',
      'Jalan Lingkungan Cor Beton & One Gate System',
    ],
  },
  {
    id: 'card-3',
    category: 'promo',
    categoryLabel: 'Progress & Kualitas',
    metaLabel: 'Update Lapangan',
    duration: '00:52',
    title: 'Progress Pembangunan & Kualitas Bangunan',
    description:
      'Transparansi progres konstruksi dan standar material pilihan untuk kenyamanan jangka panjang.',
    video_url: '',
    fallbackImage:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
    localFallbackImage: '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
    modalTitle: 'Progress Pembangunan & Kualitas Material',
    modalDesc:
      'Komitmen Pangestu Properti menghadirkan hunian kokoh dengan pengawasan teknis ketat di setiap tahap pembangunan unit di Bumi Indah Lestari 2.',
    modalSpecs: [
      'Pondasi Batu Kali & Struktur Beton Bertulang',
      'Dinding Hebel Plester Aci & Cat Weatherproof',
      'Kusen Aluminium & Sanitair Berkualitas',
      'Legalitas SHGB / SHM & PBG Terjamin',
    ],
  },
  {
    id: 'card-4',
    category: 'promo',
    categoryLabel: 'Promo Terbatas',
    metaLabel: 'Penawaran Eksklusif',
    duration: '00:30',
    title: 'Promo Booking 1,85 Juta & DP 0%',
    description:
      'Miliki hunian eksklusif di Ciampea Bogor tanpa beban DP besar. Kuota unit promo terbatas!',
    video_url: '',
    fallbackImage:
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80',
    localFallbackImage: '/src/assets/images/house_type_36_72_1796268373990.jpg',
    modalTitle: 'Promo Spesial: Booking 1,85 Juta & DP 0% All-In',
    modalDesc:
      'Kesempatan terbatas memiliki rumah idaman di Bumi Indah Lestari 2 dengan skema pembiayaan ringan, bebas biaya-biaya awal, dan cicilan terjangkau.',
    modalSpecs: [
      'Cukup Booking Fee Rp 1,85 Juta',
      'Promo DP 0% (Tanpa Uang Muka)',
      'Gratis Biaya KPR, BPHTB & Notaris*',
      'Bonus Kanopi / Toren Air untuk Unit Terpilih',
    ],
  },
];

interface UploadedVideo {
  url: string;
  name: string;
}

interface FilterTab {
  value: string;
  label: string;
  count: number;
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg)$/i;
const DEFAULT_LOCAL_FALLBACK = '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg';

function isSupportedVideoFile(file: File): boolean {
  return file.type.startsWith('video/') || VIDEO_EXT_RE.test(file.name);
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function resolveMediaUrl(url: string | undefined): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:|blob:|\/)/i.test(trimmed)) return trimmed;
  return `/${trimmed}`;
}

function getCardFilterKey(card: VideoCardItem): string {
  const label = (card.categoryLabel || '').trim();
  if (label) return label.toLowerCase();
  return (card.category || 'lainnya').trim().toLowerCase();
}

function getCardFilterDisplay(card: VideoCardItem): string {
  const label = (card.categoryLabel || '').trim();
  if (label) return label;
  if (card.category === 'akses') return 'Lingkungan & Akses';
  if (card.category === 'promo') return 'Promo & Progress';
  return 'House Tour';
}

export interface VideoSectionProps {
  whatsappNumber?: string;
  brandName?: string;
  videos?: VideoCardItem[];
}

export function VideoSection({
  whatsappNumber = '6283806901299',
  brandName = 'Pangestu Properti',
  videos,
}: VideoSectionProps) {
  const cards = useMemo(
    () => (Array.isArray(videos) ? videos : DEFAULT_VIDEO_CARDS),
    [videos]
  );

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [isLandscape, setIsLandscape] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [modalInitialTime, setModalInitialTime] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState('');
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);

  const [uploadedVideos, setUploadedVideos] = useState<Record<string, UploadedVideo>>({});
  const [playingCardId, setPlayingCardId] = useState<string | null>(null);
  const [manualPlayCardId, setManualPlayCardId] = useState<string | null>(null);
  const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [durationMap, setDurationMap] = useState<Record<string, string>>({});

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const objectUrlsRef = useRef<Record<string, string>>({});
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Build actual filter tabs dynamically from the cards currently present in the database
  const filters = useMemo<FilterTab[]>(() => {
    const groups = new Map<string, { label: string; count: number }>();
    for (const card of cards) {
      const key = getCardFilterKey(card);
      const existing = groups.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        groups.set(key, { label: getCardFilterDisplay(card), count: 1 });
      }
    }

    const tabs: FilterTab[] = [
      { value: 'all', label: 'Semua Video', count: cards.length },
    ];
    for (const [value, info] of groups.entries()) {
      tabs.push({ value, label: info.label, count: info.count });
    }
    return tabs;
  }, [cards]);

  // Fall back to 'all' safely if a category disappears after deleting a video in /admin
  const effectiveFilter = useMemo(() => {
    if (activeFilter === 'all') return 'all';
    return filters.some((f) => f.value === activeFilter) ? activeFilter : 'all';
  }, [activeFilter, filters]);

  const visibleCards = useMemo(() => {
    if (effectiveFilter === 'all') return cards;
    return cards.filter((card) => getCardFilterKey(card) === effectiveFilter);
  }, [cards, effectiveFilter]);

  const selectedCard = useMemo(
    () => (selectedCardId ? cards.find((c) => c.id === selectedCardId) ?? null : null),
    [cards, selectedCardId]
  );
  const isModalOpen = selectedCard !== null;

  const gridCountClass = useMemo(() => {
    const count = visibleCards.length;
    if (count <= 1) return 'count-1';
    if (count === 2) return 'count-2';
    if (count === 3) return 'count-3';
    return 'count-4-plus';
  }, [visibleCards.length]);

  const getCardVideoSrc = useCallback(
    (card: VideoCardItem): string => {
      return uploadedVideos[card.id]?.url || resolveMediaUrl(card.video_url);
    },
    [uploadedVideos]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3000);
  }, []);

  // Cleanup object URLs & toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      for (const url of Object.values(objectUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
      objectUrlsRef.current = {};
    };
  }, []);

  // Keep playingCardId consistent if cards list changes after deletion in /admin
  useEffect(() => {
    if (playingCardId && !visibleCards.some((c) => c.id === playingCardId)) {
      setPlayingCardId(null);
      setManualPlayCardId(null);
    }
  }, [visibleCards, playingCardId]);

  // Lock body scroll safely when modal opens and restore on close/unmount
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCardId(null);
      }
    };
    document.addEventListener('keydown', handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isModalOpen]);

  const pauseOtherCards = useCallback((exceptCardId: string | null) => {
    for (const [id, el] of Object.entries(videoRefs.current)) {
      if (id !== exceptCardId && el && !el.paused) {
        el.pause();
      }
    }
    setPlayingCardId((curr) => (curr && curr !== exceptCardId ? null : curr));
    setManualPlayCardId((curr) => (curr && curr !== exceptCardId ? null : curr));
  }, []);

  const playVideoSafely = useCallback(
    async (cardId: string, videoEl: HTMLVideoElement, preferUnmuted: boolean) => {
      videoEl.muted = !preferUnmuted;
      try {
        await videoEl.play();
        setMutedMap((prev) => ({ ...prev, [cardId]: videoEl.muted }));
        setPlayingCardId(cardId);
        setManualPlayCardId(cardId);
      } catch {
        // Fallback to muted playback if browser autoplay policy blocks unmuted playback
        try {
          videoEl.muted = true;
          await videoEl.play();
          setMutedMap((prev) => ({ ...prev, [cardId]: true }));
          setPlayingCardId(cardId);
          setManualPlayCardId(cardId);
        } catch {
          setPlayingCardId((curr) => (curr === cardId ? null : curr));
        }
      }
    },
    []
  );

  const loadLocalVideoFile = useCallback(
    (cardId: string, file: File | undefined | null) => {
      if (!file || !isSupportedVideoFile(file)) {
        showToast('Mohon pilih file format video (.mp4, .webm, .mov)');
        return;
      }

      const prevUrl = objectUrlsRef.current[cardId];
      if (prevUrl) {
        URL.revokeObjectURL(prevUrl);
      }

      const nextUrl = URL.createObjectURL(file);
      objectUrlsRef.current[cardId] = nextUrl;

      setUploadedVideos((prev) => ({
        ...prev,
        [cardId]: { url: nextUrl, name: file.name },
      }));
      setProgressMap((prev) => ({ ...prev, [cardId]: 0 }));
      pauseOtherCards(cardId);

      requestAnimationFrame(() => {
        const videoEl = videoRefs.current[cardId];
        if (videoEl) {
          videoEl.currentTime = 0;
          void playVideoSafely(cardId, videoEl, true);
        }
      });

      showToast(`Video "${file.name}" berhasil dimuat!`);
    },
    [pauseOtherCards, playVideoSafely, showToast]
  );

  const openCinemaModal = useCallback(
    (card: VideoCardItem) => {
      const cardVideo = videoRefs.current[card.id];
      const currentTime =
        cardVideo && Number.isFinite(cardVideo.currentTime) ? cardVideo.currentTime : 0;
      pauseOtherCards(null);
      setModalInitialTime(currentTime);
      setSelectedCardId(card.id);
    },
    [pauseOtherCards]
  );

  const closeCinemaModal = useCallback(() => {
    if (modalVideoRef.current && !modalVideoRef.current.paused) {
      modalVideoRef.current.pause();
    }
    setSelectedCardId(null);
  }, []);

  const toggleCardVideo = useCallback(
    (card: VideoCardItem) => {
      const hasVid = Boolean(getCardVideoSrc(card));
      if (!hasVid) {
        openCinemaModal(card);
        return;
      }

      const videoEl = videoRefs.current[card.id];
      if (!videoEl) return;

      if (videoEl.paused) {
        pauseOtherCards(card.id);
        void playVideoSafely(card.id, videoEl, true);
      } else {
        videoEl.pause();
        setPlayingCardId((curr) => (curr === card.id ? null : curr));
        setManualPlayCardId((curr) => (curr === card.id ? null : curr));
      }
    },
    [getCardVideoSrc, openCinemaModal, pauseOtherCards, playVideoSafely]
  );

  const toggleCardMute = useCallback(
    (card: VideoCardItem) => {
      if (!getCardVideoSrc(card)) return;
      const videoEl = videoRefs.current[card.id];
      if (!videoEl) return;
      const nextMuted = !videoEl.muted;
      videoEl.muted = nextMuted;
      setMutedMap((prev) => ({ ...prev, [card.id]: nextMuted }));
    },
    [getCardVideoSrc]
  );

  const handleSeek = useCallback(
    (e: React.MouseEvent<HTMLDivElement>, card: VideoCardItem) => {
      e.stopPropagation();
      if (!getCardVideoSrc(card)) return;
      const videoEl = videoRefs.current[card.id];
      if (!videoEl || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) {
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0) return;
      const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      videoEl.currentTime = clickRatio * videoEl.duration;
      setProgressMap((prev) => ({ ...prev, [card.id]: clickRatio * 100 }));
    },
    [getCardVideoSrc]
  );

  const handleFilterChange = useCallback(
    (nextFilter: string) => {
      pauseOtherCards(null);
      setActiveFilter(nextFilter);
    },
    [pauseOtherCards]
  );

  const handleToggleRatio = useCallback(() => {
    setIsLandscape((prev) => {
      const next = !prev;
      showToast(
        next ? 'Tampilan diubah ke Landscape' : 'Tampilan diubah ke Portrait Reels 9:16'
      );
      return next;
    });
  }, [showToast]);

  const cleanWaPhone = useMemo(
    () => (whatsappNumber || '6283806901299').replace(/[^0-9]/g, '') || '6283806901299',
    [whatsappNumber]
  );

  const modalWaUrl = useMemo(() => {
    const title = selectedCard?.modalTitle || 'Bumi Indah Lestari 2';
    const waText = encodeURIComponent(
      `Halo ${brandName}, saya baru menonton video "${title}" di Bumi Indah Lestari 2 dan ingin info brosur & simulasi KPR.`
    );
    return `https://wa.me/${cleanWaPhone}?text=${waText}`;
  }, [brandName, cleanWaPhone, selectedCard]);

  const modalVideoSrc = selectedCard ? getCardVideoSrc(selectedCard) : '';

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <section
      id="bil2-video-cards-section"
      className="bil2-vc-root"
    >
      <div className="bil2-vc-container">
        {/* Header Section */}
        <div className="bil2-vc-header">
          <div>
            <div className="bil2-vc-badge">
              <span className="bil2-vc-dot" />
              {brandName} • Ciampea, Bogor
            </div>
            <h2 className="bil2-vc-title">
              Eksplorasi Video <span>Bumi Indah Lestari 2</span>
            </h2>
            <p className="bil2-vc-subtitle">
              Saksikan langsung suasana klaster, detail spesifikasi rumah, hingga promo terbaru.
              Klik <strong>"+ Upload Video"</strong> atau tarik file video Anda ke masing-masing
              kartu untuk menguji tampilan konten.
            </p>
          </div>
        </div>

        {/* Dynamic Filter & Ratio Toolbar */}
        <div className="bil2-vc-toolbar">
          <div className="bil2-vc-filters" role="tablist" aria-label="Filter Kategori Video">
            {filters.map((f) => (
              <button
                key={f.value}
                type="button"
                role="tab"
                aria-selected={effectiveFilter === f.value}
                className={`bil2-vc-filter-btn ${effectiveFilter === f.value ? 'active' : ''}`}
                onClick={() => handleFilterChange(f.value)}
              >
                {f.label} ({f.count})
              </button>
            ))}
          </div>

          <div className="bil2-vc-actions-right">
            <button
              type="button"
              id="bil2-ratio-toggle"
              className="bil2-vc-tool-btn"
              title="Ubah Rasio Kartu (Portrait Reels vs Landscape)"
              onClick={handleToggleRatio}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="3" width="12" height="18" rx="2" />
              </svg>
              <span>{isLandscape ? 'Mode: Landscape 16:10' : 'Mode: Portrait 9:16'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Merged Video Cards Grid */}
        {visibleCards.length > 0 ? (
          <div
            id="bil2-vc-grid"
            className={`bil2-vc-grid ${gridCountClass} ${isLandscape ? 'is-landscape' : ''}`}
          >
            {visibleCards.map((card) => {
              const videoSrc = getCardVideoSrc(card);
              const hasVideo = Boolean(videoSrc);
              const isPlaying = playingCardId === card.id;
              const isManualPlay = manualPlayCardId === card.id;
              const isMuted = mutedMap[card.id] ?? true;
              const progress = progressMap[card.id] ?? 0;
              const durationText = durationMap[card.id] || card.duration;
              const isDragOver = dragOverCardId === card.id;
              const posterSrc = resolveMediaUrl(card.fallbackImage) || DEFAULT_LOCAL_FALLBACK;

              return (
                <article
                  key={card.id}
                  className={`bil2-vc-card ${hasVideo ? 'has-video' : ''} ${
                    isPlaying ? 'is-playing' : ''
                  } ${isDragOver ? 'drag-over' : ''}`}
                  data-category={card.category}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverCardId !== card.id) {
                      setDragOverCardId(card.id);
                    }
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDragOverCardId(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverCardId(null);
                    loadLocalVideoFile(card.id, e.dataTransfer.files?.[0]);
                  }}
                  onMouseMove={(e) => {
                    if (prefersReducedMotion || window.innerWidth < 768) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5;
                    const y = (e.clientY - rect.top) / rect.height - 0.5;
                    e.currentTarget.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
                  }}
                  onMouseEnter={() => {
                    const videoEl = videoRefs.current[card.id];
                    if (hasVideo && !isManualPlay && videoEl && videoEl.paused) {
                      videoEl.muted = true;
                      setMutedMap((prev) => ({ ...prev, [card.id]: true }));
                      videoEl.play().catch(() => {});
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = '';
                    const videoEl = videoRefs.current[card.id];
                    if (hasVideo && !isManualPlay && videoEl && !videoEl.paused) {
                      videoEl.pause();
                      videoEl.currentTime = 0;
                    }
                  }}
                >
                  <div className="bil2-vc-media-wrap">
                    <img
                      src={posterSrc}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      className="bil2-vc-fallback-bg"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = card.localFallbackImage || DEFAULT_LOCAL_FALLBACK;
                      }}
                    />
                    <div className="bil2-vc-arch-pattern" />
                    <video
                      ref={(el) => {
                        if (el) {
                          videoRefs.current[card.id] = el;
                        } else {
                          delete videoRefs.current[card.id];
                        }
                      }}
                      src={videoSrc || undefined}
                      poster={posterSrc}
                      className="bil2-vc-video"
                      playsInline
                      muted={isMuted}
                      loop
                      preload="metadata"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCardVideo(card);
                      }}
                      onLoadedMetadata={(e) => {
                        const dur = e.currentTarget.duration;
                        if (Number.isFinite(dur) && dur > 0) {
                          setDurationMap((prev) => ({ ...prev, [card.id]: formatDuration(dur) }));
                        }
                      }}
                      onPlay={() => {
                        setPlayingCardId(card.id);
                      }}
                      onPause={() => {
                        setPlayingCardId((curr) => (curr === card.id ? null : curr));
                      }}
                      onTimeUpdate={(e) => {
                        const el = e.currentTarget;
                        if (Number.isFinite(el.duration) && el.duration > 0) {
                          setProgressMap((prev) => ({
                            ...prev,
                            [card.id]: (el.currentTime / el.duration) * 100,
                          }));
                        }
                      }}
                    />
                  </div>
                  <div className="bil2-vc-scrim-top" />
                  <div className="bil2-vc-scrim-bottom" />

                  <div className="bil2-vc-card-top">
                    <span className="bil2-vc-cat-pill">{getCardFilterDisplay(card)}</span>
                    <label
                      className="bil2-vc-upload-trigger"
                      title="Unggah file video (.mp4/.webm/.mov) ke kartu ini"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                      <span>Upload Video</span>
                      <input
                        type="file"
                        className="bil2-vc-file-input"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        hidden
                        onChange={(e) => {
                          loadLocalVideoFile(card.id, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    className="bil2-vc-center-play"
                    aria-label={`Putar Video ${card.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCardVideo(card);
                    }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                  </button>

                  <div className="bil2-vc-empty-hint">
                    <span>Tarik video ke sini atau klik + Upload Video</span>
                  </div>

                  <div className="bil2-vc-card-bottom">
                    <div className="bil2-vc-meta-row">
                      <span>{card.metaLabel}</span>
                      <span className="bil2-vc-duration">{durationText}</span>
                    </div>
                    <h3 className="bil2-vc-card-title">{card.title}</h3>
                    <p className="bil2-vc-card-desc">{card.description}</p>

                    <div className="bil2-vc-inline-controls">
                      <button
                        type="button"
                        className="bil2-vc-ctrl-btn bil2-btn-play"
                        title="Play / Pause"
                        aria-label={isPlaying ? `Pause ${card.title}` : `Play ${card.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCardVideo(card);
                        }}
                      >
                        {isPlaying ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <rect x="6" y="4" width="4" height="16" />
                            <rect x="14" y="4" width="4" height="16" />
                          </svg>
                        ) : (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="6 4 20 12 6 20 6 4" />
                          </svg>
                        )}
                      </button>

                      <button
                        type="button"
                        className="bil2-vc-ctrl-btn bil2-btn-mute"
                        title="Mute / Unmute"
                        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCardMute(card);
                        }}
                      >
                        {isMuted ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <line x1="23" y1="9" x2="17" y2="15" />
                            <line x1="17" y1="9" x2="23" y2="15" />
                          </svg>
                        ) : (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          </svg>
                        )}
                      </button>

                      <div
                        className="bil2-vc-progress-wrap"
                        title="Klik untuk lompat durasi"
                        onClick={(e) => handleSeek(e, card)}
                      >
                        <div
                          className="bil2-vc-progress-bar"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <button
                        type="button"
                        className="bil2-vc-cinema-btn bil2-btn-cinema"
                        title="Buka Tampilan Cinema & Detail Unit"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCinemaModal(card);
                        }}
                      >
                        <span>Detail</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <polyline points="15 3 21 3 21 9" />
                          <polyline points="9 21 3 21 3 15" />
                          <line x1="21" y1="3" x2="14" y2="10" />
                          <line x1="3" y1="21" x2="10" y2="14" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#4d4a44' }}>
            Belum ada konten video. Tambahkan video baru melalui panel <strong>/admin</strong>.
          </div>
        )}
      </div>

      {/* Cinema Lightbox Modal */}
      <div
        id="bil2-vc-modal"
        className={`bil2-vc-modal ${isModalOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bil2-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            closeCinemaModal();
          }
        }}
      >
        <div className="bil2-vc-modal-box">
          <button
            type="button"
            id="bil2-modal-close"
            className="bil2-vc-modal-close"
            aria-label="Tutup Modal"
            onClick={closeCinemaModal}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <div className="bil2-vc-modal-video-area">
            {selectedCard && modalVideoSrc ? (
              <video
                ref={modalVideoRef}
                id="bil2-modal-video"
                key={modalVideoSrc}
                src={modalVideoSrc}
                poster={resolveMediaUrl(selectedCard.fallbackImage) || DEFAULT_LOCAL_FALLBACK}
                controls
                playsInline
                autoPlay
                onLoadedMetadata={(e) => {
                  const vid = e.currentTarget;
                  if (modalInitialTime > 0 && Number.isFinite(vid.duration) && modalInitialTime < vid.duration) {
                    vid.currentTime = modalInitialTime;
                  }
                  vid.play().catch(() => {});
                }}
              />
            ) : (
              <div id="bil2-modal-empty" className="bil2-vc-modal-placeholder">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#dfc683"
                  strokeWidth="1.5"
                  style={{ margin: '0 auto 0.75rem auto', display: 'block' }}
                >
                  <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                  <line x1="7" y1="2" x2="7" y2="22" />
                  <line x1="17" y1="2" x2="17" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                </svg>
                <p style={{ color: '#ffffff', fontWeight: 600, margin: '0 0 0.4rem 0' }}>
                  Belum Ada File Video Terpasang
                </p>
                <p style={{ fontSize: '0.82rem', margin: 0 }}>
                  Silakan unggah video melalui tombol <strong>"+ Upload Video"</strong> pada kartu
                  atau melalui halaman <strong>/admin</strong> untuk memutarnya di Cinema View.
                </p>
              </div>
            )}
          </div>

          <div className="bil2-vc-modal-info">
            <div>
              <span
                className="bil2-vc-cat-pill"
                style={{ display: 'inline-block', marginBottom: '0.75rem' }}
              >
                Bumi Indah Lestari 2
              </span>
              <h3 id="bil2-modal-title" className="bil2-vc-modal-title">
                {selectedCard ? selectedCard.modalTitle : 'Judul Video Properti'}
              </h3>
              <p id="bil2-modal-desc" className="bil2-vc-modal-desc">
                {selectedCard
                  ? selectedCard.modalDesc
                  : 'Deskripsi lengkap properti akan tampil di sini.'}
              </p>
              <ul id="bil2-modal-specs" className="bil2-vc-spec-list">
                {(selectedCard?.modalSpecs || []).map((spec, idx) => (
                  <li key={idx}>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#2d5447"
                      strokeWidth="2.5"
                      style={{ flexShrink: 0 }}
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <a
                id="bil2-modal-wa-link"
                href={modalWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bil2-vc-wa-btn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>Tanya Unit Ini via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Toast */}
      <div
        id="bil2-vc-toast"
        role="status"
        aria-live="polite"
        className={`bil2-vc-toast ${toastMessage ? 'show' : ''}`}
      >
        {toastMessage}
      </div>
    </section>
  );
}

export default VideoSection;
