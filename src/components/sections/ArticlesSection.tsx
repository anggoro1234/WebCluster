import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Maximize2,
  MessageCircle,
  Search,
  Share2,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import './ArticlesSection.css';

export interface ArticleItem {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readTime: string;
  location: string;
  author: string;
  image_url: string;
  gallery_images: string[];
  highlights: string[];
  featured: boolean;
}

export interface ArticlesSectionProps {
  articles?: ArticleItem[];
  whatsappNumber?: string;
  brandName?: string;
}

export const FALLBACK_ARTICLE_IMAGE = '/FotoTampilan/PerumahanModerndiLembahBerkabut.png';

export const DEFAULT_ARTICLES: ArticleItem[] = [
  {
    id: 'art-1',
    category: 'Akad Kredit',
    title: 'Akad Massal Tahap 2 Berjalan Lancar: 18 Keluarga Resmi Miliki Hunian Impian',
    excerpt:
      'Sebanyak 18 keluarga muda dan karyawan resmi menandatangani akad KPR bersubsidi FLPP bersama mitra perbankan dengan proses cepat dan pendampingan penuh.',
    content:
      'Pangestu Properti kembali menyelenggarakan Akad Kredit KPR Subsidi Tahap 2 bagi calon penghuni Bumi Indah Lestari 2 di kawasan Ciampea, Bogor. Seluruh proses penandatanganan dokumen berlangsung tertib bersama tim notaris rekanan dan pihak perbankan.\n\nMelalui pendampingan pemberkasan sejak tahap awal survei hingga verifikasi SLIK OJK, para konsumen dapat menyelesaikan seluruh tahapan tanpa kendala berarti. Banyak peserta akad yang memanfaatkan skema DP ringan dan cicilan tetap sepanjang tenor.\n\nSetelah proses akad selesai, tim lapangan langsung menjadwalkan pemeriksaan akhir unit (checklist kualitas) bersama masing-masing pemilik rumah sebelum jadwal serah terima kunci.',
    date: '2026-12-05',
    readTime: '4 mnt baca',
    location: 'Kantor Pemasaran Ciampea, Bogor',
    author: 'Tim KPR & Legal',
    image_url: '/FotoTampilan/PerumahanModerndiLembahBerkabut.png',
    gallery_images: [
      '/FotoTampilan/PerumahanModerndiLembahBerkabut.png',
      '/FotoRumah/TipeDelima3D.jpeg',
      '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
    ],
    highlights: [
      'Pendampingan pemberkasan KPR hingga disetujui bank',
      'Legalitas SHGB / SHM & PBG siap diverifikasi langsung',
      'Angsuran tetap (flat) hingga lunas untuk unit subsidi FLPP',
      'Langsung masuk jadwal inspeksi unit bersama pemilik',
    ],
    featured: true,
  },
  {
    id: 'art-2',
    category: 'Progres Lapangan',
    title: 'Update Konstruksi Blok B & C: Infrastruktur Jalan & Pengecoran Saluran Rampung',
    excerpt:
      'Pekerjaan pemadatan jalan lingkungan, pemasangan saluran drainase tertutup, dan finishing atap baja ringan pada unit siap huni terus dikebut sesuai jadwal.',
    content:
      'Tim teknis lapangan Pangestu Properti terus memantau kualitas pengerjaan di Blok B dan Blok C Bumi Indah Lestari 2. Minggu ini, pekerjaan saluran drainase lingkungan telah tersambung menyeluruh guna memastikan kawasan bebas genangan saat musim hujan.\n\nPada struktur bangunan, seluruh unit menggunakan dinding hebel plester aci yang rapi, rangka atap baja ringan standar SNI, serta kusen aluminium yang tahan terhadap perubahan cuaca dan rayap.\n\nCalon pembeli diperbolehkan meninjau langsung proses konstruksi di lapangan setiap hari agar mendapatkan transparansi penuh terhadap material yang digunakan.',
    date: '2026-12-01',
    readTime: '3 mnt baca',
    location: 'Blok B & C Bumi Indah Lestari 2',
    author: 'Tim Teknis & Lapangan',
    image_url: '/src/assets/images/house_type_30_60_1796268373465.jpg',
    gallery_images: [
      '/src/assets/images/house_type_30_60_1796268373465.jpg',
      '/FotoRumah/TipeRumahSubsidi.png',
    ],
    highlights: [
      'Drainase lingkungan tersambung rapi & anti-genangan',
      'Struktur beton bertulang & dinding hebel presisi',
      'Terbuka untuk inspeksi progres langsung oleh konsumen',
    ],
    featured: false,
  },
  {
    id: 'art-3',
    category: 'Serah Terima',
    title: 'Serah Terima Kunci & Pengecekan Unit Siap Huni Lengkap dengan Meja Dapur',
    excerpt:
      'Kebahagiaan penghuni baru saat menerima kunci rumah disertai pemeriksaan kelistrikan, aliran air bersih, serta kelengkapan dapur siap pakai.',
    content:
      'Momen serah terima kunci menjadi penanda dimulainya kehidupan baru bagi keluarga penghuni Bumi Indah Lestari 2. Sebelum berita acara ditandatangani, tim pengawas bersama pemilik melakukan pengecekan menyeluruh mulai dari instalasi listrik 1300 VA, kran air bersih, hingga kerapatan jendela.\n\nSalah satu keunggulan yang paling diapresiasi penghuni pada unit promo adalah area belakang yang sudah dilengkapi meja dapur keramik dan bak cuci piring sehingga lebih hemat biaya renovasi awal.\n\nLingkungan klaster yang tenang, asri, dan dekat dengan jalur angkot serta kawasan pendidikan IPB Dramaga membuat para penghuni baru antusias segera menempati rumahnya.',
    date: '2026-11-24',
    readTime: '4 mnt baca',
    location: 'Area Hunian Blok A',
    author: 'Tim Customer Care',
    image_url: '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
    gallery_images: [
      '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
      '/src/assets/images/kitchen_before_standard_1796268374907.jpg',
    ],
    highlights: [
      'Checklist kualitas listrik, air bersih, dan kunci bersama pemilik',
      'Area dapur rapi siap dimanfaatkan keluarga muda',
      'Dekat fasilitas pendidikan, pasar tradisional, & akses transportasi',
    ],
    featured: false,
  },
  {
    id: 'art-4',
    category: 'Event & Survei',
    title: 'Open House Akhir Pekan & Konsultasi Gratis Simulasi Cicilan KPR',
    excerpt:
      'Antusiasme pengunjung mengikuti tur rumah contoh Tipe Delima dan Edelweiss Kios sembari konsultasi langsung kelayakan berkas KPR di lokasi proyek.',
    content:
      'Program Open House Akhir Pekan di Bumi Indah Lestari 2 ramai dikunjungi keluarga muda dan pelaku usaha lokal yang ingin melihat langsung unit contoh Tipe 30/60 Delima maupun Tipe Komersil Edelweiss Kios.\n\nPengunjung diajak berkeliling melihat tata ruang 2 kamar tidur yang fungsional, ventilasi silang yang sejuk, serta potensi area usaha di bagian depan klaster yang menghadap jalur utama warga.\n\nTim marketing juga memberikan simulasi cicilan real-time sesuai penghasilan dan tenor pilihan, termasuk informasi ketersediaan unit hook serta promo booking spesial akhir tahun.',
    date: '2026-11-18',
    readTime: '3 mnt baca',
    location: 'Show Unit Bumi Indah Lestari 2',
    author: 'Tim Marketing & Konsultan',
    image_url: '/src/assets/images/house_type_36_72_1796268373990.jpg',
    gallery_images: [
      '/src/assets/images/house_type_36_72_1796268373990.jpg',
      '/FotoRumah/TipeKiosEdelweiss3D.jpeg',
      '/FotoRumah/TipeEdelweisKios.png',
    ],
    highlights: [
      'Tur langsung unit contoh Subsidi & Komersil Edelweiss Kios',
      'Gratis cek estimasi angsuran & konsultasi berkas KPR',
      'Survei lokasi tersedia setiap hari Senin s.d. Minggu',
    ],
    featured: false,
  },
];

const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const LONG_MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatIndoDate(dateStr: string, long = false): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || '').trim());
  if (!match) return dateStr || 'Terbaru';
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = match[3];
  const months = long ? LONG_MONTHS_ID : SHORT_MONTHS_ID;
  const monthLabel = months[monthIdx];
  if (!monthLabel) return dateStr;
  return `${day} ${monthLabel} ${year}`;
}

function getSafeImageUrl(url?: string): string {
  const raw = String(url || '').trim();
  if (!raw) return FALLBACK_ARTICLE_IMAGE;
  if (/^uploads\//i.test(raw)) return `/${raw}`;
  if (/^(https?:\/\/|\/|data:image\/(png|jpe?g|webp|gif);base64,)/i.test(raw)) return raw;
  return FALLBACK_ARTICLE_IMAGE;
}

function handleImageFallback(e: React.SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_ARTICLE_IMAGE;
}

function getGalleryPhotos(article: ArticleItem): string[] {
  const cover = getSafeImageUrl(article.image_url);
  const extras = (Array.isArray(article.gallery_images) ? article.gallery_images : [])
    .map((url) => getSafeImageUrl(url))
    .filter((url) => Boolean(url));
  const combined = [cover, ...extras];
  return Array.from(new Set(combined));
}

function getParagraphs(content: string, excerpt: string): string[] {
  const raw = String(content || '').trim() || String(excerpt || '').trim();
  if (!raw) return ['Dokumentasi kegiatan lapangan bersama tim Pangestu Properti.'];
  return raw
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function ArticlesSection({
  articles,
  whatsappNumber = '6281234567890',
  brandName = 'Bumi Indah Lestari 2',
}: ArticlesSectionProps) {
  const sourceArticles = articles !== undefined ? articles : DEFAULT_ARTICLES;

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [isPhotoZoomed, setIsPhotoZoomed] = useState<boolean>(false);
  const [readProgress, setReadProgress] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const modalScrollRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const safeWhatsappNumber = useMemo(
    () => whatsappNumber.replace(/\D/g, '') || '6281234567890',
    [whatsappNumber]
  );

  // Build dynamic filter pills strictly from active articles
  const filterTabs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of sourceArticles) {
      const cat = item.category.trim() || 'Kegiatan';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    const categoryTabs = Array.from(counts.entries()).map(([cat, count]) => ({
      id: cat,
      label: cat,
      count,
    }));
    return [
      { id: 'all', label: 'Semua Kegiatan', count: sourceArticles.length },
      ...categoryTabs,
    ];
  }, [sourceArticles]);

  const effectiveCategory = useMemo(() => {
    if (activeCategory === 'all') return 'all';
    const stillExists = sourceArticles.some(
      (a) => (a.category.trim() || 'Kegiatan') === activeCategory
    );
    return stillExists ? activeCategory : 'all';
  }, [activeCategory, sourceArticles]);

  useEffect(() => {
    if (activeCategory !== effectiveCategory) {
      setActiveCategory(effectiveCategory);
    }
  }, [activeCategory, effectiveCategory]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sourceArticles.filter((item) => {
      const itemCat = item.category.trim() || 'Kegiatan';
      if (effectiveCategory !== 'all' && itemCat !== effectiveCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.title,
        item.excerpt,
        item.content,
        item.category,
        item.location,
        item.author,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [sourceArticles, effectiveCategory, searchQuery]);

  // Adaptive lead-vs-secondary split so layout dynamically merges with zero empty gaps
  const { leadArticle, gridArticles } = useMemo(() => {
    if (filteredArticles.length === 0) {
      return { leadArticle: null as ArticleItem | null, gridArticles: [] as ArticleItem[] };
    }
    if (filteredArticles.length === 1) {
      return { leadArticle: filteredArticles[0], gridArticles: [] as ArticleItem[] };
    }
    if (filteredArticles.length <= 3) {
      return { leadArticle: null as ArticleItem | null, gridArticles: filteredArticles };
    }
    const leadIdx = Math.max(
      0,
      filteredArticles.findIndex((a) => a.featured)
    );
    const chosenLead = filteredArticles[leadIdx];
    const rest = filteredArticles.filter((_, idx) => idx !== leadIdx);
    return { leadArticle: chosenLead, gridArticles: rest };
  }, [filteredArticles]);

  const orderedModalList = useMemo(() => {
    if (leadArticle) {
      return [leadArticle, ...gridArticles];
    }
    return gridArticles;
  }, [leadArticle, gridArticles]);

  const activeModalIndex = useMemo(() => {
    if (!activeArticleId) return -1;
    return orderedModalList.findIndex((a) => a.id === activeArticleId);
  }, [activeArticleId, orderedModalList]);

  const activeArticle = activeModalIndex >= 0 ? orderedModalList[activeModalIndex] : null;
  const activeGallery = useMemo(
    () => (activeArticle ? getGalleryPhotos(activeArticle) : []),
    [activeArticle]
  );

  // Close modal automatically if open article was deleted from backend
  useEffect(() => {
    if (activeArticleId && !activeArticle) {
      setActiveArticleId(null);
      setIsPhotoZoomed(false);
    }
  }, [activeArticleId, activeArticle]);

  // Body overflow lock & keyboard shortcuts inside modal
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (!activeArticle) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPhotoZoomed) {
          setIsPhotoZoomed(false);
        } else {
          setActiveArticleId(null);
        }
      } else if (e.key === 'ArrowRight' && activeGallery.length > 1) {
        setActivePhotoIndex((prev) => (prev + 1) % activeGallery.length);
      } else if (e.key === 'ArrowLeft' && activeGallery.length > 1) {
        setActivePhotoIndex((prev) => (prev - 1 + activeGallery.length) % activeGallery.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeArticle, activeGallery.length, isPhotoZoomed]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const openArticle = (article: ArticleItem) => {
    setActiveArticleId(article.id);
    setActivePhotoIndex(0);
    setIsPhotoZoomed(false);
    setReadProgress(0);
    setCopiedLink(false);
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }
  };

  const handleModalScroll = () => {
    const el = modalScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    const pct = Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100)));
    setReadProgress(pct);
  };

  const handleShareArticle = async (article: ArticleItem) => {
    if (typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/#artikel-kegiatan-section`;
    const shareText = `${article.title} — ${brandName}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: shareText, text: article.excerpt, url: shareUrl });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      }
    } catch {
      // Ignore user cancellation / clipboard restrictions
    }
    setCopiedLink(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 2400);
  };

  const secondaryCountClass =
    gridArticles.length === 1
      ? 'count-cards-1'
      : gridArticles.length === 2
        ? 'count-cards-2'
        : '';

  return (
    <section className="bil2-art-root" aria-labelledby="bil2-art-heading">
      <div className="bil2-art-container">
        {/* Header */}
        <header className="bil2-art-header">
          <div className="bil2-art-badge">
            <span className="bil2-art-dot" aria-hidden="true" />
            <span>Update &amp; Dokumentasi Lapangan</span>
          </div>
          <h2 id="bil2-art-heading" className="bil2-art-title">
            Jurnal &amp; Dokumentasi{' '}
            <span className="bil2-art-title-accent">Kegiatan Terbaru</span>
          </h2>
          <p className="bil2-art-subtitle">
            Transparansi aktivitas nyata di {brandName} — mulai dari proses akad kredit KPR, progres
            infrastruktur klaster, serah terima kunci, hingga open house akhir pekan.
          </p>
        </header>

        {/* Filter Tabs & Search Toolbar */}
        <div className="bil2-art-toolbar">
          <div className="bil2-art-filters" role="tablist" aria-label="Filter kategori artikel">
            {filterTabs.map((tab) => {
              const isActive = effectiveCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`bil2-art-filter-btn${isActive ? ' is-active' : ''}`}
                >
                  <span>{tab.label}</span>
                  <span className="bil2-art-filter-count">({tab.count})</span>
                </button>
              );
            })}
          </div>

          <div className="bil2-art-search-wrap">
            <Search size={15} className="bil2-art-search-icon" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kegiatan, blok, topik..."
              aria-label="Cari artikel kegiatan"
              className="bil2-art-search-input"
            />
            {searchQuery.trim() !== '' && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="bil2-art-search-clear"
                aria-label="Bersihkan pencarian"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filteredArticles.length === 0 ? (
          <div className="bil2-art-empty">
            <BookOpen size={30} color="#1a3a2e" />
            <h3>
              {sourceArticles.length === 0
                ? 'Belum Ada Artikel Kegiatan'
                : 'Artikel Tidak Ditemukan'}
            </h3>
            <p>
              {sourceArticles.length === 0
                ? 'Dokumentasi kegiatan terbaru sedang disiapkan oleh tim Pangestu Properti dan akan tampil otomatis setelah dipublikasikan dari panel admin.'
                : 'Tidak ada dokumentasi yang sesuai dengan filter atau kata kunci pencarian Anda.'}
            </p>
            {(effectiveCategory !== 'all' || searchQuery.trim() !== '') && (
              <button
                type="button"
                className="bil2-art-btn-primary"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
              >
                Tampilkan Semua Kegiatan
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Featured Lead Story Card (when count === 1 or count >= 4) */}
            {leadArticle && (
              <article
                className="bil2-art-featured"
                onClick={() => openArticle(leadArticle)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openArticle(leadArticle);
                  }
                }}
              >
                <div className="bil2-art-featured-media">
                  <img
                    src={getSafeImageUrl(leadArticle.image_url)}
                    alt={leadArticle.title}
                    loading="lazy"
                    decoding="async"
                    onError={handleImageFallback}
                  />

                  <div className="bil2-art-photo-overlay-top">
                    <span className="bil2-art-date-pill">
                      <Calendar size={13} />
                      <span>{formatIndoDate(leadArticle.date)}</span>
                    </span>
                    {getGalleryPhotos(leadArticle).length > 1 && (
                      <span className="bil2-art-gallery-pill">
                        <Camera size={13} />
                        <span>{getGalleryPhotos(leadArticle).length} Foto</span>
                      </span>
                    )}
                  </div>

                  {getGalleryPhotos(leadArticle).length > 1 && (
                    <div className="bil2-art-thumb-strip" aria-hidden="true">
                      {getGalleryPhotos(leadArticle)
                        .slice(0, 3)
                        .map((imgUrl, idx) => (
                          <div key={`${leadArticle.id}-thumb-${idx}`} className="bil2-art-thumb-mini">
                            <img src={imgUrl} alt="" onError={handleImageFallback} />
                          </div>
                        ))}
                      {getGalleryPhotos(leadArticle).length > 3 && (
                        <span className="bil2-art-thumb-more">
                          +{getGalleryPhotos(leadArticle).length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="bil2-art-featured-body">
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.85rem',
                      }}
                    >
                      <span className="bil2-art-featured-ribbon">
                        <Sparkles size={13} />
                        <span>Sorotan Utama</span>
                      </span>
                      <span className="bil2-art-cat-pill">{leadArticle.category}</span>
                    </div>

                    <h3 className="bil2-art-featured-title">{leadArticle.title}</h3>

                    <div className="bil2-art-meta-row" style={{ margin: '0.75rem 0 0.9rem' }}>
                      <span className="bil2-art-meta-item">
                        <MapPin size={14} color="#9d7f56" />
                        <span>{leadArticle.location}</span>
                      </span>
                      <span className="bil2-art-meta-item bil2-art-mono">
                        <Clock size={14} color="#9d7f56" />
                        <span>{leadArticle.readTime}</span>
                      </span>
                      <span className="bil2-art-meta-item">
                        <User size={14} color="#9d7f56" />
                        <span>{leadArticle.author}</span>
                      </span>
                    </div>

                    <p className="bil2-art-featured-excerpt">{leadArticle.excerpt}</p>

                    {leadArticle.highlights.length > 0 && (
                      <ul className="bil2-art-highlights-preview" style={{ marginTop: '1rem' }}>
                        {leadArticle.highlights.slice(0, 3).map((point, idx) => (
                          <li key={idx}>
                            <CheckCircle2 size={15} />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="bil2-art-card-footer">
                    <button
                      type="button"
                      className="bil2-art-btn-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        openArticle(leadArticle);
                      }}
                    >
                      <span>Baca Liputan Lengkap</span>
                      <ArrowRight size={16} />
                    </button>

                    <span className="bil2-art-meta-item" style={{ fontSize: '0.8rem' }}>
                      {getGalleryPhotos(leadArticle).length > 1
                        ? `${getGalleryPhotos(leadArticle).length} Dokumentasi Foto`
                        : 'Dokumentasi Resmi'}
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* Dynamic Flex-Wrap Grid (centers trailing items automatically without gaps) */}
            {gridArticles.length > 0 && (
              <div
                className={`bil2-art-secondary-wrap ${secondaryCountClass}${!leadArticle ? ' is-solo' : ''}`}
              >
                {gridArticles.map((article) => {
                  const photos = getGalleryPhotos(article);
                  return (
                    <article
                      key={article.id}
                      className="bil2-art-card"
                      onClick={() => openArticle(article)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openArticle(article);
                        }
                      }}
                    >
                      <div className="bil2-art-card-media">
                        <img
                          src={getSafeImageUrl(article.image_url)}
                          alt={article.title}
                          loading="lazy"
                          decoding="async"
                          onError={handleImageFallback}
                        />
                        <div className="bil2-art-photo-overlay-top">
                          <span className="bil2-art-date-pill">
                            <Calendar size={12} />
                            <span>{formatIndoDate(article.date)}</span>
                          </span>
                          {photos.length > 1 && (
                            <span className="bil2-art-gallery-pill">
                              <Camera size={12} />
                              <span>{photos.length}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="bil2-art-card-body">
                        <div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.5rem',
                            }}
                          >
                            <span className="bil2-art-cat-pill">{article.category}</span>
                            <span className="bil2-art-meta-item bil2-art-mono" style={{ fontSize: '0.75rem' }}>
                              <Clock size={12} />
                              <span>{article.readTime}</span>
                            </span>
                          </div>

                          <h3 className="bil2-art-card-title">{article.title}</h3>
                          <p className="bil2-art-card-excerpt">{article.excerpt}</p>
                        </div>

                        <div>
                          <div className="bil2-art-meta-row" style={{ marginBottom: '0.75rem', fontSize: '0.76rem' }}>
                            <span className="bil2-art-meta-item">
                              <MapPin size={13} color="#9d7f56" />
                              <span>{article.location}</span>
                            </span>
                          </div>

                          <div className="bil2-art-card-footer">
                            <span className="bil2-art-read-link">
                              <span>Baca Artikel</span>
                              <ArrowRight size={15} />
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#7c776f' }}>
                              {article.author}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Editorial Reader & Multi-Photo Lightbox Modal */}
      {activeArticle && (
        <div
          className="bil2-art-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bil2-art-modal-title"
          onClick={() => setActiveArticleId(null)}
        >
          <div className="bil2-art-modal" onClick={(e) => e.stopPropagation()}>
            {/* Scroll Reading Progress Bar */}
            <div className="bil2-art-progress-track" aria-hidden="true">
              <div className="bil2-art-progress-bar" style={{ width: `${readProgress}%` }} />
            </div>

            {/* Modal Sticky Header */}
            <div className="bil2-art-modal-topbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <span className="bil2-art-cat-pill">{activeArticle.category}</span>
                <span className="bil2-art-meta-item bil2-art-mono" style={{ fontSize: '0.78rem' }}>
                  <Calendar size={13} color="#9d7f56" />
                  <span>{formatIndoDate(activeArticle.date, true)}</span>
                </span>
              </div>

              <div className="bil2-art-modal-actions-top">
                <button
                  type="button"
                  onClick={() => void handleShareArticle(activeArticle)}
                  className="bil2-art-icon-btn"
                >
                  {copiedLink ? <Check size={14} /> : <Share2 size={14} />}
                  <span>{copiedLink ? 'Tautan Disalin' : 'Bagikan'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveArticleId(null)}
                  className="bil2-art-close-btn"
                  aria-label="Tutup artikel"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div
              ref={modalScrollRef}
              onScroll={handleModalScroll}
              className="bil2-art-modal-scroll"
            >
              {/* Photo Gallery Stage */}
              <div
                className="bil2-art-gallery-stage"
                onClick={() => setIsPhotoZoomed(true)}
                title="Klik untuk memperbesar foto"
              >
                <img
                  src={activeGallery[activePhotoIndex] || getSafeImageUrl(activeArticle.image_url)}
                  alt={`${activeArticle.title} - foto ${activePhotoIndex + 1}`}
                  onError={handleImageFallback}
                />

                <button
                  type="button"
                  className="bil2-art-gallery-zoom-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPhotoZoomed(true);
                  }}
                >
                  <Maximize2 size={13} />
                  <span>Perbesar Foto</span>
                </button>

                {activeGallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="bil2-art-gallery-nav prev"
                      aria-label="Foto sebelumnya"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndex(
                          (prev) => (prev - 1 + activeGallery.length) % activeGallery.length
                        );
                      }}
                    >
                      <ChevronLeft size={19} />
                    </button>
                    <button
                      type="button"
                      className="bil2-art-gallery-nav next"
                      aria-label="Foto berikutnya"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndex((prev) => (prev + 1) % activeGallery.length);
                      }}
                    >
                      <ChevronRight size={19} />
                    </button>
                    <span
                      className="bil2-art-gallery-pill"
                      style={{ position: 'absolute', bottom: '0.85rem', right: '0.85rem' }}
                    >
                      Foto {activePhotoIndex + 1} / {activeGallery.length}
                    </span>
                  </>
                )}
              </div>

              {/* Gallery Thumbnails */}
              {activeGallery.length > 1 && (
                <div className="bil2-art-gallery-thumbs">
                  {activeGallery.map((imgUrl, idx) => (
                    <button
                      key={`${activeArticle.id}-gal-${idx}`}
                      type="button"
                      className={`bil2-art-gallery-thumb${idx === activePhotoIndex ? ' is-selected' : ''}`}
                      onClick={() => setActivePhotoIndex(idx)}
                      aria-label={`Lihat foto ${idx + 1}`}
                    >
                      <img src={imgUrl} alt="" onError={handleImageFallback} />
                    </button>
                  ))}
                </div>
              )}

              {/* Headline & Meta */}
              <div>
                <h3 id="bil2-art-modal-title" className="bil2-art-modal-title">
                  {activeArticle.title}
                </h3>
                <div className="bil2-art-meta-row" style={{ marginTop: '0.75rem' }}>
                  <span className="bil2-art-meta-item">
                    <MapPin size={14} color="#9d7f56" />
                    <span>{activeArticle.location}</span>
                  </span>
                  <span className="bil2-art-meta-item bil2-art-mono">
                    <Clock size={14} color="#9d7f56" />
                    <span>{activeArticle.readTime}</span>
                  </span>
                  <span className="bil2-art-meta-item">
                    <User size={14} color="#9d7f56" />
                    <span>{activeArticle.author}</span>
                  </span>
                </div>
              </div>

              {/* Safe Multi-Paragraph Editorial Prose */}
              <div className="bil2-art-article-prose">
                {getParagraphs(activeArticle.content, activeArticle.excerpt).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Highlights Box */}
              {activeArticle.highlights.length > 0 && (
                <div className="bil2-art-modal-highlights">
                  <h4>Poin Penting Kegiatan</h4>
                  <ul className="bil2-art-highlights-preview">
                    {activeArticle.highlights.map((point, idx) => (
                      <li key={idx}>
                        <CheckCircle2 size={16} />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Modal Sticky Footer (Prev/Next + WhatsApp CTA) */}
            <div className="bil2-art-modal-footer">
              <div className="bil2-art-modal-pager">
                <button
                  type="button"
                  disabled={activeModalIndex <= 0}
                  onClick={() => {
                    if (activeModalIndex > 0) {
                      openArticle(orderedModalList[activeModalIndex - 1]);
                    }
                  }}
                  className="bil2-art-icon-btn"
                  style={{ opacity: activeModalIndex <= 0 ? 0.45 : 1 }}
                >
                  <ChevronLeft size={15} />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  disabled={activeModalIndex >= orderedModalList.length - 1}
                  onClick={() => {
                    if (activeModalIndex < orderedModalList.length - 1) {
                      openArticle(orderedModalList[activeModalIndex + 1]);
                    }
                  }}
                  className="bil2-art-icon-btn"
                  style={{ opacity: activeModalIndex >= orderedModalList.length - 1 ? 0.45 : 1 }}
                >
                  <span>Berikutnya</span>
                  <ChevronRight size={15} />
                </button>
              </div>

              <a
                href={`https://wa.me/${safeWhatsappNumber}?text=${encodeURIComponent(
                  `Halo Marketing ${brandName}, saya baru membaca dokumentasi "${activeArticle.title}" dan ingin konsultasi jadwal survei / promo unit tersedia.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bil2-art-btn-primary"
              >
                <MessageCircle size={16} />
                <span>Tanya &amp; Jadwalkan Survei</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen High-Res Photo Zoom Overlay */}
      {activeArticle && isPhotoZoomed && (
        <div
          className="bil2-art-zoom-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan foto penuh"
          onClick={() => setIsPhotoZoomed(false)}
        >
          <button
            type="button"
            className="bil2-art-zoom-close"
            onClick={() => setIsPhotoZoomed(false)}
            aria-label="Tutup tampilan foto penuh"
          >
            <X size={20} />
          </button>

          <div className="bil2-art-zoom-frame" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeGallery[activePhotoIndex] || getSafeImageUrl(activeArticle.image_url)}
              alt={`${activeArticle.title} - tampilan penuh`}
              onError={handleImageFallback}
            />
            {activeGallery.length > 1 && (
              <>
                <button
                  type="button"
                  className="bil2-art-gallery-nav prev"
                  aria-label="Foto sebelumnya"
                  onClick={() =>
                    setActivePhotoIndex(
                      (prev) => (prev - 1 + activeGallery.length) % activeGallery.length
                    )
                  }
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className="bil2-art-gallery-nav next"
                  aria-label="Foto berikutnya"
                  onClick={() =>
                    setActivePhotoIndex((prev) => (prev + 1) % activeGallery.length)
                  }
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>

          <p className="bil2-art-zoom-caption" onClick={(e) => e.stopPropagation()}>
            {activeArticle.title}
            {activeGallery.length > 1
              ? ` • Foto ${activePhotoIndex + 1} dari ${activeGallery.length}`
              : ''}
          </p>
        </div>
      )}
    </section>
  );
}

export default ArticlesSection;
