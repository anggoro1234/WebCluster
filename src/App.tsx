/**
 * PANGESTU PROPERTY - Premium Real Estate Marketing
 * @license SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { VideoSection, DEFAULT_VIDEO_CARDS, VideoCardItem } from './components/sections/VideoSection';
import {
  ArticlesSection,
  ArticleItem,
  DEFAULT_ARTICLES,
  FALLBACK_ARTICLE_IMAGE,
} from './components/sections/ArticlesSection';
import { HouseTypesSection } from './components/sections/HouseTypesSection';
import { KPRCalculatorSection } from './components/sections/KPRCalculatorSection';
import ProgrammaticSiteplan from './components/sections/ProgrammaticSiteplan';
import { LocationSection } from './components/sections/LocationSection';
import { FAQSection } from './components/sections/FAQSection';
import { FloatingWhatsApp } from './components/ui/FloatingWhatsApp';
import './styles/design-tokens.css';

// Import property data
import propertyData from '../data.json';

type UnitStatus = 'Available' | 'Booked' | 'Sold';

interface HouseTypeItem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  building_area: string;
  land_area: string;
  dimensions: string;
  bedrooms: number;
  bathrooms: number;
  image_url: string;
  specs: string[];
  benefits: string[];
}

interface UnitItem {
  id: string;
  block: string;
  number: string;
  house_type_id: string;
  house_type_name: string;
  unit_type?: string;
  dimensions: string;
  position: string;
  status: UnitStatus;
}

const SYNC_INTERVAL_MS = 15000;
const API_TIMEOUT_MS = 5000;

function normalizeUnitStatus(status: unknown): UnitStatus {
  if (status === 'Booked' || status === 'Sold') return status;
  return 'Available';
}

function toText(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : value == null ? fallback : String(value);
}

function toTextList(value: unknown): string[] {
  return Array.isArray(value) ? value.map((v) => toText(v)).filter((v) => v.trim() !== '') : [];
}

function toCount(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

function normalizeHouseTypes(raw: unknown): HouseTypeItem[] {
  if (!Array.isArray(raw)) return [];
  const result: HouseTypeItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const id = toText(r.id).trim();
    const name = toText(r.name).trim();
    if (!id || !name) continue;
    result.push({
      id,
      name,
      category: toText(r.category),
      tagline: toText(r.tagline),
      building_area: toText(r.building_area),
      land_area: toText(r.land_area),
      dimensions: toText(r.dimensions),
      bedrooms: toCount(r.bedrooms, 2),
      bathrooms: toCount(r.bathrooms, 1),
      image_url: toText(r.image_url),
      specs: toTextList(r.specs),
      benefits: toTextList(r.benefits),
    });
  }
  return result;
}

function normalizeUnits(raw: unknown): UnitItem[] {
  if (!Array.isArray(raw)) return [];
  const result: UnitItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const id = toText(r.id).trim();
    if (!id) continue;
    const unitType = toText(r.unit_type).trim();
    result.push({
      id,
      block: toText(r.block, 'Blok A'),
      number: toText(r.number),
      house_type_id: toText(r.house_type_id),
      house_type_name: toText(r.house_type_name),
      ...(unitType ? { unit_type: unitType } : {}),
      dimensions: toText(r.dimensions),
      position: toText(r.position),
      status: normalizeUnitStatus(r.status),
    });
  }
  return result;
}

function normalizeVideoCategory(value: unknown): VideoCardItem['category'] {
  if (value === 'tour' || value === 'akses' || value === 'promo') return value;
  return 'tour';
}

function normalizeVideos(raw: unknown): VideoCardItem[] {
  if (!Array.isArray(raw)) return [];
  const result: VideoCardItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const id = toText(r.id).trim();
    const title = toText(r.title).trim();
    if (!id || !title) continue;
    const category = normalizeVideoCategory(r.category);
    result.push({
      id,
      category,
      categoryLabel: toText(r.categoryLabel, category === 'akses' ? 'Lingkungan & Akses' : category === 'promo' ? 'Promo & Progress' : 'House Tour'),
      metaLabel: toText(r.metaLabel, 'Pangestu Properti • Bogor'),
      duration: toText(r.duration, '00:45'),
      title,
      description: toText(r.description),
      video_url: toText(r.video_url),
      fallbackImage: toText(r.fallbackImage, '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg'),
      modalTitle: toText(r.modalTitle, title),
      modalDesc: toText(r.modalDesc, toText(r.description)),
      modalSpecs: toTextList(r.modalSpecs),
    });
  }
  return result;
}

function normalizeArticles(raw: unknown): ArticleItem[] {
  if (!Array.isArray(raw)) return [];
  const result: ArticleItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const id = toText(r.id).trim();
    const title = toText(r.title).trim();
    if (!id || !title) continue;
    const image_url = toText(r.image_url, FALLBACK_ARTICLE_IMAGE);
    const rawGallery = toTextList(r.gallery_images);
    result.push({
      id,
      category: toText(r.category, 'Kegiatan & Info'),
      title,
      excerpt: toText(r.excerpt),
      content: toText(r.content, toText(r.excerpt)),
      date: toText(r.date),
      readTime: toText(r.readTime, '3 mnt baca'),
      location: toText(r.location, 'Bumi Indah Lestari 2, Ciampea'),
      author: toText(r.author, 'Tim Pangestu Properti'),
      image_url,
      gallery_images: rawGallery.length > 0 ? rawGallery : [image_url],
      highlights: toTextList(r.highlights),
      featured: Boolean(r.featured),
    });
  }
  return result;
}

async function fetchApiList(url: string): Promise<unknown[] | null> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!res.ok) return null;
    const result = await res.json();
    return result && result.success && Array.isArray(result.data) ? result.data : null;
  } catch {
    // API server not running, timed out, or returned non-JSON: keep current data.
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export default function App() {
  const data = propertyData;
  const [houseTypes, setHouseTypes] = useState<HouseTypeItem[]>(() =>
    normalizeHouseTypes(propertyData.house_types)
  );
  const [units, setUnits] = useState<UnitItem[]>(() => normalizeUnits(propertyData.units));
  const [videos, setVideos] = useState<VideoCardItem[]>(() => {
    const rawVideos = (propertyData as Record<string, unknown>).videos;
    return Array.isArray(rawVideos) ? normalizeVideos(rawVideos) : DEFAULT_VIDEO_CARDS;
  });
  const [articles, setArticles] = useState<ArticleItem[]>(() => {
    const rawArticles = (propertyData as Record<string, unknown>).articles;
    return Array.isArray(rawArticles) ? normalizeArticles(rawArticles) : DEFAULT_ARTICLES;
  });

  // Keep the public website identical to the admin panel: house types, units, videos, and articles
  // are read from the live API on load, whenever the tab regains focus, and periodically while
  // visible. Falls back to the bundled data.json if the API server is not running.
  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let houseSig = '';
    let unitSig = '';
    let videoSig = '';
    let articleSig = '';

    const sync = async () => {
      if (inFlight || cancelled || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const [rawHouses, rawUnits, rawVideos, rawArticles] = await Promise.all([
          fetchApiList('/api/house-types'),
          fetchApiList('/api/units'),
          fetchApiList('/api/videos'),
          fetchApiList('/api/articles'),
        ]);
        if (cancelled) return;

        if (rawHouses) {
          const nextHouses = normalizeHouseTypes(rawHouses);
          const sig = JSON.stringify(nextHouses);
          // Never blank the section if the API momentarily returns an empty list.
          if (nextHouses.length > 0 && sig !== houseSig) {
            houseSig = sig;
            setHouseTypes(nextHouses);
          }
        }
        if (rawUnits) {
          const nextUnits = normalizeUnits(rawUnits);
          const sig = JSON.stringify(nextUnits);
          if (sig !== unitSig) {
            unitSig = sig;
            setUnits(nextUnits);
          }
        }
        if (rawVideos) {
          const nextVideos = normalizeVideos(rawVideos);
          const sig = JSON.stringify(nextVideos);
          if (sig !== videoSig) {
            videoSig = sig;
            setVideos(nextVideos);
          }
        }
        if (rawArticles) {
          const nextArticles = normalizeArticles(rawArticles);
          const sig = JSON.stringify(nextArticles);
          if (sig !== articleSig) {
            articleSig = sig;
            setArticles(nextArticles);
          }
        }
      } finally {
        inFlight = false;
      }
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') void sync();
    };

    void sync();
    const timer = window.setInterval(() => void sync(), SYNC_INTERVAL_MS);
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-text-primary)] min-h-screen">
      {/* Skip Link for Accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header Navigation */}
      <Header
        brandName={data.project.brand_name}
        whatsappNumber={data.project.whatsapp_number}
      />

      {/* Main Content */}
      <main id="main-content">
        {/* Hero Section */}
        <HeroSection data={data.project} />

        {/* Overview Section */}
        <section id="ringkasan" className="relative py-16 sm:py-28 bg-gradient-to-br from-white via-[#fafaf9] to-[#f5f1e8] overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-accent-100)] rounded-full blur-3xl opacity-30 -z-10"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-[var(--color-primary-100)] rounded-full blur-3xl opacity-20 -z-10"></div>
          
          <div className="container">
            <div className="grid lg:grid-cols-[1fr,1.1fr] gap-16 items-center">
              {/* Left: Content */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="lg:pr-8"
              >
                {/* Badge */}
                <motion.div
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary-100)] border border-[var(--color-primary-200)] mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  <svg className="w-4 h-4 text-[var(--color-primary-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-xs font-semibold text-[var(--color-primary-700)] uppercase tracking-wider">
                    Ciampea, Bogor · 10 Menit ke IPB · KPR Subsidi FLPP
                  </span>
                </motion.div>

                {/* Main Title */}
                <h2 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[var(--color-text-primary)] mb-8 leading-[1.1]">
                  <span className="block">BUMI INDAH</span>
                  <span className="block text-[var(--color-primary-600)]">LESTARI 2</span>
                </h2>

                {/* Subtitle */}
                <div className="space-y-4 mb-8">
                  <p className="text-2xl sm:text-3xl text-[var(--color-text-primary)] font-bold leading-tight">
                    Rumah Subsidi Siap Huni dengan Dapur Tertutup
                  </p>
                  <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed">
                    Perumahan subsidi premium di lokasi strategis dengan fasilitas lengkap dan akses mudah ke berbagai pusat aktivitas.
                  </p>
                </div>

                {/* Key Features */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-100)] flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-[var(--color-primary-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--color-text-primary)]">Dapur Tertutup</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">Sudah lengkap</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-100)] flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-[var(--color-primary-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--color-text-primary)]">KPR Subsidi</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">Bunga 5% flat</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-100)] flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-[var(--color-primary-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--color-text-primary)]">Lokasi Strategis</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">Dekat IPB</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-100)] flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-[var(--color-primary-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--color-text-primary)]">Harga Terjangkau</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">Mulai Rp185jt</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right: Image with enhanced design */}
              <motion.div
                className="relative"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                {/* Main Image */}
                <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
                  <img
                    src="/FotoTampilan/PerumahanModerndiLembahBerkabut.png"
                    alt="Perumahan Modern di Lembah Berkabut - Bumi Indah Lestari 2"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                </div>

                {/* Floating Badge - Unit Tersedia */}
                <motion.div
                  className="absolute -bottom-6 -left-6 bg-gradient-to-br from-[#b8956a] to-[#9d7f56] text-white p-6 rounded-2xl shadow-2xl"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, type: 'spring' }}
                >
                  <p className="text-sm font-medium mb-1 opacity-90">Unit Tersedia</p>
                  <p className="font-mono text-4xl font-bold">
                    {units.filter((u) => u.status === 'Available').length}+
                  </p>
                  <p className="text-xs opacity-75 mt-1">Siap dimiliki</p>
                </motion.div>

                {/* Floating Badge - New */}
                <motion.div
                  className="absolute -top-4 -right-4 bg-green-500 text-white px-8 py-4 rounded-full shadow-lg transform rotate-12"
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                >
                  <p className="text-base font-bold">Ready Stock</p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 3 (Baru): Eksplorasi Video Content Cards */}
        <div id="video-content-section" className="w-full">
          <VideoSection
            whatsappNumber={data.project.whatsapp_number}
            brandName={data.project.brand_name}
            videos={videos}
          />
        </div>

        {/* Section 4 (Baru): Artikel & Dokumentasi Kegiatan (Terpisah) */}
        <div id="artikel-kegiatan-section" className="w-full">
          <ArticlesSection
            articles={articles}
            whatsappNumber={data.project.whatsapp_number}
            brandName={data.project.brand_name}
          />
        </div>

        {/* Benefits Section */}
        <section className="py-12 sm:py-24 bg-[var(--color-background-alt)]">
          <div className="container">
            <div className="text-center mb-16">
              <motion.p
                className="text-sm font-semibold text-[var(--color-primary-600)] mb-3 tracking-wide uppercase"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                Mengapa {data.project.brand_name}
              </motion.p>
              <motion.h2
                className="font-serif text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)]"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
              >
                Kenapa Harus Pilih PANGESTU PROPERTY?
              </motion.h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {data.benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-shadow"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="w-12 h-12 rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)] flex items-center justify-center font-mono text-xl font-bold mb-4">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[var(--color-text-primary)] mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-[var(--color-text-secondary)] leading-relaxed">
                    {benefit.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* House Types Section */}
        <HouseTypesSection
          houseTypes={houseTypes}
          whatsappNumber={data.project.whatsapp_number}
          brandName={data.project.brand_name}
        />

        {/* Programmatic Siteplan */}
        <ProgrammaticSiteplan
          units={units}
          houseTypes={houseTypes}
          project={data.project}
        />

        {/* KPR Calculator Section */}
        <KPRCalculatorSection
          pricing={data.pricing}
          whatsappNumber={data.project.whatsapp_number}
          brandName={data.project.brand_name}
        />

        {/* Location Section */}
        <LocationSection
          location={data.project.location}
          mapsQuery={data.project.maps_query}
          mapsEmbedUrl={data.project.maps_embed_url}
          proximity={data.proximity}
        />

        {/* FAQ Section */}
        <FAQSection
          whatsappNumber={data.project.whatsapp_number}
          brandName={data.project.brand_name}
        />
      </main>

      {/* Footer */}
      <Footer
        brandName={data.project.brand_name}
        projectName={data.project.name}
        location={data.project.location}
        whatsappNumber={data.project.whatsapp_number}
        whatsappDisplay={data.project.whatsapp_display}
        email={data.project.email}
        instagram={data.project.instagram}
        facebook={data.project.facebook}
      />

      {/* Floating WhatsApp Button */}
      <FloatingWhatsApp
        phoneNumber={data.project.whatsapp_number}
        brandName={data.project.brand_name}
      />
    </div>
  );
}