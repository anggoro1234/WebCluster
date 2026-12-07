/**
 * PANGESTU PROPERTY - Premium Real Estate Marketing
 * @license SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { HouseTypesSection } from './components/sections/HouseTypesSection';
import { BuyerJourneySection } from './components/sections/BuyerJourneySection';
import { KPRCalculatorSection } from './components/sections/KPRCalculatorSection';
import ProgrammaticSiteplan from './components/sections/ProgrammaticSiteplan';
import { LocationSection } from './components/sections/LocationSection';
import { FAQSection } from './components/sections/FAQSection';
import { VideoSection } from './components/sections/VideoSection';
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

  // Keep the public website identical to the admin panel: house types and units are read from the
  // live API on load, whenever the tab regains focus, and periodically while the page is visible.
  // Falls back to the bundled data.json if the API server is not running.
  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let houseSig = '';
    let unitSig = '';

    const sync = async () => {
      if (inFlight || cancelled || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const [rawHouses, rawUnits] = await Promise.all([
          fetchApiList('/api/house-types'),
          fetchApiList('/api/units'),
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
        <section id="ringkasan" className="py-12 sm:py-24 bg-white">
          <div className="container">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left: Content */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <p className="text-sm font-semibold text-[var(--color-primary-600)] mb-3 tracking-wide">
                  Ciampea, Bogor Â· 10 Menit ke Kampus IPB Â· KPR Subsidi FLPP
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-text-primary)] mb-6">
                  {data.project.name}
                </h2>
                <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed mb-6">
                  {data.project.hero_title}
                </p>
                <p className="text-base text-[var(--color-text-secondary)] leading-relaxed">
                  {data.project.hero_subtitle}
                </p>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-6 mt-12">
                  <motion.div
                    className="p-6 rounded-xl bg-[var(--color-primary-50)] border border-[var(--color-primary-200)]"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <p className="text-sm text-[var(--color-primary-700)] font-medium mb-2">
                      Booking Fee
                    </p>
                    <p className="font-mono text-2xl font-bold text-[var(--color-primary-800)]">
                      Rp {(data.pricing.booking_fee / 1000000).toFixed(1)}jt
                    </p>
                  </motion.div>
                  <motion.div
                    className="p-6 rounded-xl bg-[var(--color-success-light)] border border-[var(--color-success)]"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <p className="text-sm text-[var(--color-success-dark)] font-medium mb-2">
                      Uang Muka (DP)
                    </p>
                    <p className="font-mono text-2xl font-bold text-[var(--color-success-dark)]">
                      Rp 0
                    </p>
                  </motion.div>
                </div>
              </motion.div>

              {/* Right: Image */}
              <motion.div
                className="relative"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                  <img
                    src={data.project.hero_image}
                    alt={data.project.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <motion.div
                  className="absolute -bottom-6 -left-6 bg-[var(--color-accent-200)] text-[var(--color-primary-800)] p-6 rounded-xl shadow-lg"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, type: 'spring' }}
                >
                  <p className="text-sm font-medium mb-1">Unit Tersedia</p>
                  <p className="font-mono text-3xl font-bold">
                    {units.filter((u) => u.status === 'Available').length}+
                  </p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Video Section */}
        <VideoSection
          whatsappNumber={data.project.whatsapp_number}
          brandName={data.project.brand_name}
        />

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

        {/* Buyer Journey Section */}
        <BuyerJourneySection journey={data.buyer_journey} />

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