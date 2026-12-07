import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Upload,
  ExternalLink,
  X,
  Maximize2,
  Copy,
  Check,
  Film,
  Smartphone,
} from 'lucide-react';

interface VideoCardItem {
  id: string;
  filterGroup: 'house-tour' | 'lingkungan' | 'promo-progress';
  badgeLabel: string;
  metaLabel: string;
  fallbackImage: string;
  title: string;
  description: string;
  duration: string;
  modalTitle: string;
  modalDesc: string;
  modalSpecs: string[];
}

const FALLBACK_POSTER = '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg';

const VIDEO_CARDS: VideoCardItem[] = [
  {
    id: 'card-1',
    filterGroup: 'house-tour',
    badgeLabel: 'HOUSE TOUR',
    metaLabel: 'Tipe 33/60 • Ciampea',
    fallbackImage: '/src/assets/images/house_type_30_60_1796268373465.jpg',
    title: 'House Tour Tipe 30/60',
    description:
      'Intip interior modern minimalis dengan pencahayaan alami maksimal dan tata ruang siap huni.',
    duration: '00:45',
    modalTitle: 'House Tour Tipe 30/60 (Tipe Delima)',
    modalDesc:
      'Langsung lihat suasana klaster perumahan, tata ruang fungsional 2 kamar tidur, dan dapur tertutup yang sudah siap ditempati tanpa renovasi besar.',
    modalSpecs: [
      'Dapur Tertutup Lengkap + Meja Kompor',
      'Dak Toren & Dak Talang Air Anti Bocor',
      '2 Kamar Tidur · 1 Kamar Mandi',
      '10 Menit ke Kampus IPB Dramaga',
    ],
  },
  {
    id: 'card-2',
    filterGroup: 'lingkungan',
    badgeLabel: 'LINGKUNGAN & AKSES',
    metaLabel: 'Lokasi Strategis • Bogor',
    fallbackImage: '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
    title: 'Akses Dekat Kampus IPB & Tol',
    description:
      'Mobilitas harian super praktis dekat kawasan pendidikan IPB Dramaga dan akses jalur angkutan umum.',
    duration: '00:38',
    modalTitle: 'Lingkungan Asri & Akses Dekat Kampus IPB',
    modalDesc:
      'Berlokasi di Jl. KH. Abdul Fatah, Ciampea, Bogor dengan akses mudah ke pusat perbelanjaan, fasilitas kesehatan, dan jalur transportasi menuju Stasiun Bogor.',
    modalSpecs: [
      '10 Menit ke Kampus IPB Dramaga',
      '8 Menit ke Pasar & Pusat Belanja Ciampea',
      '12 Menit ke RS Karya Bhakti & RS Medika',
      'Dilalui Angkutan Umum ke Stasiun Bogor',
    ],
  },
  {
    id: 'card-3',
    filterGroup: 'promo-progress',
    badgeLabel: 'PROGRESS & KUALITAS',
    metaLabel: 'Update Lapangan',
    fallbackImage: '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
    title: 'Progress Pembangunan & Kualitas Bangunan',
    description:
      'Transparansi progres konstruksi dan standar material pilihan untuk kenyamanan jangka panjang.',
    duration: '00:52',
    modalTitle: 'Progress Pembangunan & Kualitas Bangunan',
    modalDesc:
      'Rumah dibangun dengan pondasi cakar ayam, struktur beton bertulang, double dinding hebel/batako, dan rangka atap baja ringan berstandar SNI.',
    modalSpecs: [
      'Pondasi Cakar Ayam & Beton Bertulang',
      'Double Dinding Hebel/Batako Finishing Cat',
      'Rangka Atap Baja Ringan SNI & Genteng Beton',
      'Listrik PLN 1300 VA & Sumur Pantek Siap Pakai',
    ],
  },
  {
    id: 'card-4',
    filterGroup: 'promo-progress',
    badgeLabel: 'PROMO TERBATAS',
    metaLabel: 'Penawaran Eksklusif',
    fallbackImage: '/src/assets/images/house_type_36_72_1796268373990.jpg',
    title: 'Promo Booking 1,85 Juta & DP 0%',
    description:
      'Miliki hunian eksklusif di Ciampea Bogor tanpa beban DP besar. Kuota unit promo terbatas!',
    duration: '00:30',
    modalTitle: 'Promo Spesial: Booking 1,85 Juta & DP 0%',
    modalDesc:
      'Kesempatan terbatas memiliki rumah subsidi siap huni di Bumi Indah Lestari 2 dengan skema pembiayaan ringan, bebas DP, dan cicilan KPR FLPP flat sampai lunas.',
    modalSpecs: [
      'Booking Fee Rp 1.850.000 Langsung Pilih Unit',
      'Promo DP Rp 0 (Tanpa Uang Muka)',
      'Gratis Biaya KPR Bank & Biaya Notaris',
      'Biaya Peningkatan Mutu Bisa Dicicil Sebelum Akad',
    ],
  },
];

interface FilterOption {
  value: 'all' | 'house-tour' | 'lingkungan' | 'promo-progress';
  label: string;
}

const FILTERS: FilterOption[] = [
  { value: 'all', label: `Semua Video (${VIDEO_CARDS.length})` },
  { value: 'house-tour', label: 'House Tour' },
  { value: 'lingkungan', label: 'Lingkungan & Akses' },
  { value: 'promo-progress', label: 'Promo & Progress' },
];

interface UploadedVideo {
  url: string;
  name: string;
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg)$/i;

function isSupportedVideoFile(file: File): boolean {
  return file.type.startsWith('video/') || VIDEO_EXT_RE.test(file.name);
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VideoSection({
  whatsappNumber,
  brandName,
}: {
  whatsappNumber: string;
  brandName: string;
}) {
  const [activeFilter, setActiveFilter] = useState<FilterOption['value']>('all');
  const [selectedCard, setSelectedCard] = useState<VideoCardItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [landscapeMode, setLandscapeMode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);

  const [uploadedVideos, setUploadedVideos] = useState<Record<string, UploadedVideo>>({});
  const [playingCardId, setPlayingCardId] = useState<string | null>(null);
  const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [durationMap, setDurationMap] = useState<Record<string, string>>({});

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const objectUrlsRef = useRef<Record<string, string>>({});
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isModalOpen = selectedCard !== null;

  const filteredCards = useMemo(
    () =>
      VIDEO_CARDS.filter(
        (card) => activeFilter === 'all' || card.filterGroup === activeFilter
      ),
    [activeFilter]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3200);
  }, []);

  // Revoke any object URLs and clear active timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
      if (copiedTimeoutRef.current) {
        clearTimeout(copiedTimeoutRef.current);
      }
      for (const url of Object.values(objectUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
      objectUrlsRef.current = {};
    };
  }, []);

  // Lock body scroll safely while modal is open and restore on close/unmount
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCard(null);
      }
    };
    document.addEventListener('keydown', handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isModalOpen]);

  const attachVideoFile = useCallback(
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
      setMutedMap((prev) => ({ ...prev, [cardId]: true }));
      setPlayingCardId(cardId);

      // Start playback smoothly once React binds the new src
      requestAnimationFrame(() => {
        const videoEl = videoRefs.current[cardId];
        if (!videoEl) return;
        videoEl.muted = true;
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {
          setPlayingCardId((curr) => (curr === cardId ? null : curr));
        });
      });

      showToast(`Video "${file.name}" berhasil dimuat!`);
    },
    [showToast]
  );

  const handleUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, cardId: string) => {
      const file = e.target.files?.[0];
      attachVideoFile(cardId, file);
      e.target.value = '';
    },
    [attachVideoFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>, cardId: string) => {
      e.preventDefault();
      setDragOverCardId(null);
      const file = e.dataTransfer.files?.[0];
      attachVideoFile(cardId, file);
    },
    [attachVideoFile]
  );

  const openModal = useCallback((card: VideoCardItem) => {
    // Pause any inline card video before opening the Cinema View modal
    setPlayingCardId((currId) => {
      if (currId && videoRefs.current[currId]) {
        videoRefs.current[currId]?.pause();
      }
      return null;
    });
    setSelectedCard(card);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedCard(null);
  }, []);

  const toggleCardPlay = useCallback(
    (card: VideoCardItem) => {
      const hasVideo = Boolean(uploadedVideos[card.id]);
      if (!hasVideo) {
        openModal(card);
        return;
      }

      const videoEl = videoRefs.current[card.id];
      if (!videoEl) return;

      if (!videoEl.paused) {
        videoEl.pause();
        setPlayingCardId((curr) => (curr === card.id ? null : curr));
        return;
      }

      // Pause any other playing card
      for (const [id, el] of Object.entries(videoRefs.current)) {
        if (id !== card.id && el && !el.paused) {
          el.pause();
        }
      }

      videoEl
        .play()
        .then(() => {
          setPlayingCardId(card.id);
        })
        .catch(() => {
          showToast('Klik tombol putar sekali lagi untuk memulai video.');
        });
    },
    [uploadedVideos, openModal, showToast]
  );

  const toggleCardMute = useCallback(
    (cardId: string) => {
      const nextMuted = !(mutedMap[cardId] ?? true);
      setMutedMap((prev) => ({ ...prev, [cardId]: nextMuted }));
      const videoEl = videoRefs.current[cardId];
      if (videoEl) {
        videoEl.muted = nextMuted;
      }
    },
    [mutedMap]
  );

  const handleSeek = useCallback(
    (e: React.MouseEvent<HTMLDivElement>, cardId: string) => {
      e.stopPropagation();
      const videoEl = videoRefs.current[cardId];
      if (!videoEl || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) {
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      videoEl.currentTime = ratio * videoEl.duration;
      setProgressMap((prev) => ({ ...prev, [cardId]: ratio * 100 }));
    },
    []
  );

  const handleCopySectionRef = useCallback(async () => {
    const snippet = `<VideoSection whatsappNumber="${whatsappNumber}" brandName="${brandName}" />`;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(snippet);
      }
      setCopiedCode(true);
      showToast('Kode section berhasil disalin ke clipboard');
      if (copiedTimeoutRef.current) {
        clearTimeout(copiedTimeoutRef.current);
      }
      copiedTimeoutRef.current = setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      showToast('Kode section siap digunakan: <VideoSection />');
    }
  }, [whatsappNumber, brandName, showToast]);

  const cleanWaPhone = useMemo(
    () => (whatsappNumber || '6283806901299').replace(/[^0-9]/g, ''),
    [whatsappNumber]
  );

  const buildWaUrl = useCallback(
    (title: string) => {
      const text = `Halo ${brandName}, saya baru melihat video "${title}" di Bumi Indah Lestari 2 dan ingin info brosur serta simulasi KPR.`;
      return `https://wa.me/${cleanWaPhone}?text=${encodeURIComponent(text)}`;
    },
    [brandName, cleanWaPhone]
  );

  return (
    <section
      id="bil2-video-cards-section"
      className="relative w-full py-16 sm:py-24 px-4 sm:px-6 bg-gradient-to-b from-[var(--color-neutral-50)] via-[var(--color-primary-50)]/60 to-[var(--color-background-alt)] border-y border-[var(--color-border-light)] text-[var(--color-text-primary)] overflow-hidden"
    >
      {/* Soft decorative architectural glow matching Forest Green & Champagne Gold tokens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(26,58,46,0.08)_0%,rgba(244,228,193,0.16)_45%,transparent_75%)] blur-2xl"
      />

      <div className="container max-w-[1280px] mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-4 mb-9">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-primary-100)] border border-[var(--color-primary-200)] text-[var(--color-primary-700)] text-xs font-semibold tracking-widest uppercase">
            <span className="w-2 h-2 rounded-full bg-[var(--color-primary-600)] animate-pulse" />
            <span>{brandName} • Ciampea, Bogor</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.15] text-[var(--color-text-primary)]">
            Eksplorasi Video{' '}
            <span className="text-[var(--color-primary-700)]">
              Bumi Indah Lestari 2
            </span>
          </h2>

          <p className="text-[var(--color-text-secondary)] text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Saksikan langsung suasana klaster, detail spesifikasi rumah, hingga promo terbaru.
            Klik <strong className="text-[var(--color-primary-800)] font-semibold">"+ Upload Video"</strong> atau
            tarik file video Anda ke masing-masing kartu untuk menguji tampilan konten.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col items-center justify-center gap-3.5 mb-9 pb-6 border-b border-[var(--color-border-light)]">
          {/* Category Filters */}
          <div
            className="flex flex-wrap justify-center gap-2"
            role="tablist"
            aria-label="Filter kategori video"
          >
            {FILTERS.map((f) => {
              const isActive = activeFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(f.value)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 border cursor-pointer ${
                    isActive
                      ? 'bg-[var(--color-primary-700)] border-[var(--color-primary-700)] text-white shadow-md'
                      : 'bg-white border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary-500)] hover:text-[var(--color-primary-700)] hover:bg-[var(--color-primary-50)]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Mode & Copy Controls */}
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setLandscapeMode((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer border border-[var(--color-accent-400)] bg-[var(--color-accent-100)] text-[var(--color-primary-800)] transition-all duration-200 hover:bg-[var(--color-accent-200)] hover:-translate-y-0.5 shadow-xs"
            >
              {landscapeMode ? (
                <Maximize2 className="w-4 h-4" />
              ) : (
                <Smartphone className="w-4 h-4" />
              )}
              <span>{landscapeMode ? 'Mode: Landscape 16:10' : 'Mode: Portrait 9:16'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopySectionRef}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer border border-[var(--color-border)] bg-white text-[var(--color-text-primary)] transition-all duration-200 hover:border-[var(--color-primary-500)] hover:bg-[var(--color-primary-50)] shadow-xs"
            >
              {copiedCode ? (
                <Check className="w-4 h-4 text-[var(--color-success-dark)]" />
              ) : (
                <Copy className="w-4 h-4 text-[var(--color-primary-600)]" />
              )}
              <span>{copiedCode ? 'Kode Disalin' : 'Salin Kode Section'}</span>
            </button>
          </div>
        </div>

        {/* Video Cards Grid */}
        <div
          className={`grid gap-5 ${
            landscapeMode
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {filteredCards.map((card, index) => {
            const uploaded = uploadedVideos[card.id];
            const isPlaying = playingCardId === card.id;
            const isMuted = mutedMap[card.id] ?? true;
            const progress = progressMap[card.id] ?? 0;
            const displayDuration = durationMap[card.id] || card.duration;
            const isDragOver = dragOverCardId === card.id;

            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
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
                onDrop={(e) => handleDrop(e, card.id)}
                className={`group relative overflow-hidden rounded-2xl border bg-[var(--color-primary-900)] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                  landscapeMode ? 'aspect-[16/10]' : 'aspect-[9/16]'
                } ${
                  isDragOver
                    ? 'border-[var(--color-accent-300)] ring-4 ring-[var(--color-primary-500)]/40 scale-[1.01]'
                    : 'border-[var(--color-primary-200)] hover:border-[var(--color-accent-400)]'
                }`}
              >
                {/* Media Layer */}
                <div className="absolute inset-0 w-full h-full bg-[var(--color-primary-900)] overflow-hidden">
                  <img
                    src={card.fallbackImage}
                    alt={card.title}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_POSTER;
                    }}
                    className={`absolute inset-0 w-full h-full object-cover brightness-[0.82] transition-transform duration-700 ease-out group-hover:scale-105 ${
                      uploaded ? 'opacity-0' : 'opacity-100'
                    }`}
                  />

                  {/* Subtle architectural grid overlay */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundImage:
                        'linear-gradient(rgba(244,228,193,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(244,228,193,0.06) 1px, transparent 1px)',
                      backgroundSize: '28px 28px',
                    }}
                  />

                  <video
                    ref={(el) => {
                      videoRefs.current[card.id] = el;
                    }}
                    src={uploaded?.url}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 cursor-pointer ${
                      uploaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                    playsInline
                    muted={isMuted}
                    loop
                    preload="metadata"
                    onClick={() => toggleCardPlay(card)}
                    onLoadedMetadata={(e) => {
                      const dur = e.currentTarget.duration;
                      if (Number.isFinite(dur) && dur > 0) {
                        setDurationMap((prev) => ({
                          ...prev,
                          [card.id]: formatDuration(dur),
                        }));
                      }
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
                    onPause={() => {
                      setPlayingCardId((curr) => (curr === card.id ? null : curr));
                    }}
                    onPlay={() => {
                      setPlayingCardId(card.id);
                    }}
                  />
                </div>

                {/* Top & Bottom Scrims tinted to Deep Forest Green */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-[34%] bg-gradient-to-b from-[rgba(13,31,26,0.84)] to-transparent pointer-events-none z-[2]"
                />
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[58%] bg-gradient-to-t from-[rgba(13,31,26,0.96)] via-[rgba(13,31,26,0.72)] to-transparent pointer-events-none z-[2]"
                />

                {/* Card Top: Category Pill + Upload Trigger */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex justify-between items-center gap-2 z-[5]">
                  <span className="px-2.5 py-1 rounded-full bg-[rgba(13,31,26,0.78)] backdrop-blur-md border border-[var(--color-accent-300)]/50 text-[var(--color-accent-200)] text-[10px] font-bold tracking-wider uppercase whitespace-nowrap">
                    {card.badgeLabel}
                  </span>

                  <label
                    title="Unggah file video ke kartu ini"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-500)] text-white text-[11px] font-bold cursor-pointer border border-white/25 shadow-md transition-transform duration-200 hover:scale-105 whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3 h-3 shrink-0" />
                    <span>+ Upload Video</span>
                    <input
                      type="file"
                      className="hidden"
                      accept="video/mp4,video/webm,video/quicktime,video/*"
                      onChange={(e) => handleUpload(e, card.id)}
                    />
                  </label>
                </div>

                {/* Center Play/Pause Button */}
                <button
                  type="button"
                  className={`absolute top-[43%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[rgba(19,43,35,0.72)] backdrop-blur-md border-[1.5px] border-[var(--color-accent-300)]/80 text-[var(--color-accent-200)] flex items-center justify-center cursor-pointer z-[4] shadow-[0_0_25px_rgba(244,228,193,0.22)] transition-all duration-300 hover:bg-[var(--color-accent-200)] hover:text-[var(--color-primary-900)] hover:border-white hover:scale-110 ${
                    uploaded && isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                  }`}
                  aria-label={isPlaying ? `Jeda Video ${card.title}` : `Putar Video ${card.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCardPlay(card);
                  }}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 text-current" />
                  ) : (
                    <Play className="w-6 h-6 text-current ml-0.5" />
                  )}
                </button>

                {/* Empty Upload Hint */}
                {!uploaded && (
                  <div className="absolute top-[55%] left-1/2 -translate-x-1/2 w-[88%] text-center z-[4] pointer-events-none">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-[rgba(13,31,26,0.68)] backdrop-blur-sm border border-dashed border-[var(--color-accent-200)]/45 text-[var(--color-accent-100)] text-[11px]">
                      Tarik video ke sini atau klik + Upload Video
                    </span>
                  </div>
                )}

                {/* Card Bottom Content */}
                <div className="absolute bottom-0 left-0 right-0 p-4 z-[5] flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-white/80 text-xs">
                    <span className="truncate">{card.metaLabel}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/15 text-[var(--color-accent-200)] font-mono tabular-nums font-semibold shrink-0">
                      {displayDuration}
                    </span>
                  </div>

                  <h3 className="font-serif text-[15px] sm:text-base font-bold text-white leading-snug line-clamp-2">
                    {card.title}
                  </h3>

                  <p className="text-white/75 text-xs leading-relaxed line-clamp-2">
                    {card.description}
                  </p>

                  {/* Inline Controls */}
                  <div className="flex items-center gap-2 mt-1.5 pt-2.5 border-t border-white/15">
                    <button
                      type="button"
                      className="w-7 h-7 rounded-lg bg-white/12 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-all duration-200 shrink-0 hover:bg-[var(--color-accent-200)] hover:text-[var(--color-primary-900)] hover:border-[var(--color-accent-200)]"
                      title={isPlaying ? 'Jeda' : 'Putar'}
                      aria-label={isPlaying ? `Jeda ${card.title}` : `Putar ${card.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCardPlay(card);
                      }}
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5 text-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-current ml-0.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      className="w-7 h-7 rounded-lg bg-white/12 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-all duration-200 shrink-0 hover:bg-[var(--color-accent-200)] hover:text-[var(--color-primary-900)] hover:border-[var(--color-accent-200)]"
                      title={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                      aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCardMute(card.id);
                      }}
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5 text-current" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-current" />
                      )}
                    </button>

                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progress)}
                      aria-label={`Progres pemutaran ${card.title}`}
                      onClick={(e) => handleSeek(e, card.id)}
                      className="flex-1 h-1.5 rounded-full bg-white/20 cursor-pointer relative overflow-hidden"
                    >
                      <div
                        className="h-full bg-gradient-to-r from-[var(--color-primary-400)] to-[var(--color-accent-200)] rounded-full transition-[width] duration-150"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg bg-[var(--color-accent-200)]/20 border border-[var(--color-accent-300)]/55 text-[var(--color-accent-200)] text-[11px] font-bold cursor-pointer transition-all duration-200 whitespace-nowrap shrink-0 hover:bg-[var(--color-accent-200)] hover:text-[var(--color-primary-900)]"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(card);
                      }}
                    >
                      <span>Detail</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredCards.length === 0 && (
          <div className="text-center py-12 text-[var(--color-text-secondary)]">
            Tidak ada video yang ditemukan untuk kategori ini.
          </div>
        )}
      </div>

      {/* Cinema Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[var(--z-modal)] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bil2-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.25 }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border border-[var(--color-primary-200)] rounded-2xl shadow-2xl grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                id="bil2-modal-close"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[var(--color-neutral-100)] hover:bg-[var(--color-error)] text-[var(--color-text-primary)] hover:text-white border border-[var(--color-border)] flex items-center justify-center cursor-pointer z-20 transition-colors"
                onClick={closeModal}
                aria-label="Tutup Modal"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Video Stage */}
              <div className="bg-[var(--color-primary-900)] flex items-center justify-center min-h-[280px] md:min-h-[420px] relative overflow-hidden">
                {uploadedVideos[selectedCard.id] ? (
                  <video
                    key={uploadedVideos[selectedCard.id].url}
                    src={uploadedVideos[selectedCard.id].url}
                    className="w-full h-full max-h-[75vh] object-contain"
                    controls
                    autoPlay
                    playsInline
                    poster={selectedCard.fallbackImage}
                  />
                ) : (
                  <div className="relative w-full h-full flex items-center justify-center p-6">
                    <img
                      src={selectedCard.fallbackImage}
                      alt={selectedCard.modalTitle}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_POSTER;
                      }}
                      className="absolute inset-0 w-full h-full object-cover opacity-35"
                    />
                    <div className="relative z-10 max-w-sm text-center text-white bg-[rgba(13,31,26,0.82)] backdrop-blur-md border border-[var(--color-accent-300)]/40 rounded-2xl p-6">
                      <Film className="w-11 h-11 mx-auto mb-3 text-[var(--color-accent-200)]" />
                      <p className="font-serif text-lg font-bold text-white mb-1.5">
                        Belum Ada File Video Terpasang
                      </p>
                      <p className="text-xs text-white/80 leading-relaxed mb-4">
                        Silakan unggah file video (.mp4 / .webm / .mov) ke kartu ini untuk
                        memutarnya langsung di Cinema View.
                      </p>
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-accent-200)] hover:bg-[var(--color-accent-300)] text-[var(--color-primary-900)] text-xs font-bold cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>Upload Video ke Kartu Ini</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="video/mp4,video/webm,video/quicktime,video/*"
                          onChange={(e) => handleUpload(e, selectedCard.id)}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Info Panel */}
              <div className="p-6 sm:p-7 flex flex-col justify-between gap-6 bg-white">
                <div>
                  <span className="inline-block mb-3 px-3 py-1 rounded-full bg-[var(--color-primary-100)] border border-[var(--color-primary-200)] text-[var(--color-primary-700)] text-[11px] font-bold tracking-widest uppercase">
                    {brandName} · {selectedCard.badgeLabel}
                  </span>

                  <h3
                    id="bil2-modal-title"
                    className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-text-primary)] leading-snug mb-2.5 pr-8"
                  >
                    {selectedCard.modalTitle}
                  </h3>

                  <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
                    {selectedCard.modalDesc}
                  </p>

                  <ul className="mt-4 grid gap-2.5">
                    {selectedCard.modalSpecs.map((spec, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2.5 text-[var(--color-text-primary)] text-xs sm:text-sm px-3 py-2 rounded-xl bg-[var(--color-primary-50)] border border-[var(--color-primary-200)]"
                      >
                        <Check className="w-4 h-4 text-[var(--color-primary-600)] shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <a
                    href={buildWaUrl(selectedCard.modalTitle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl bg-[var(--color-primary-700)] hover:bg-[var(--color-primary-800)] text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Tanya Unit Ini via WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[var(--color-primary-800)] border border-[var(--color-accent-300)] text-[var(--color-accent-100)] px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xl transition-all duration-300 z-[var(--z-tooltip)] ${
          toastMessage
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-5 pointer-events-none'
        }`}
      >
        {toastMessage}
      </div>
    </section>
  );
}

export default VideoSection;
