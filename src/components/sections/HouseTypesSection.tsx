import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Bed, Bath, Maximize, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface HouseType {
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

interface HouseTypesSectionProps {
  houseTypes: HouseType[];
  whatsappNumber: string;
  brandName: string;
}

const FALLBACK_HOUSE_IMAGE = '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg';

export const HouseTypesSection: React.FC<HouseTypesSectionProps> = ({
  houseTypes,
  whatsappNumber,
  brandName,
}) => {
  const [activeType, setActiveType] = useState(0);
  const safeIndex = Math.min(activeType, Math.max(0, houseTypes.length - 1));
  const currentType = houseTypes[safeIndex];

  if (!currentType) {
    return null;
  }

  const resolveImageUrl = (url: string): string => {
    const trimmed = (url || '').trim();
    if (!trimmed) return FALLBACK_HOUSE_IMAGE;
    // Absolute URLs and photos uploaded straight from the admin panel (base64 / blob) must stay untouched.
    if (/^(https?:\/\/|data:image\/|blob:|\/)/i.test(trimmed)) {
      return trimmed;
    }
    return `/${trimmed}`;
  };

  const whatsappUrl = (houseType: HouseType) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      `Halo ${brandName}, saya tertarik dengan ${houseType.name}. Mohon informasi lebih lanjut mengenai tipe ini.`
    )}`;

  return (
    <section id="tipe-rumah" className="py-24 bg-white">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.p
            className="text-sm font-semibold text-[var(--color-primary-600)] mb-3 tracking-wide uppercase"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Pilihan Tipe Rumah
          </motion.p>
          <motion.h2
            className="font-serif text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Rumah Siap Huni untuk Keluarga Anda
          </motion.h2>
          <motion.p
            className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Pilih tipe rumah yang sesuai dengan kebutuhan keluarga. Semua tipe sudah dilengkapi
            dapur tertutup dan siap ditempati.
          </motion.p>
        </div>

        {/* Type Selector Tabs */}
        <motion.div
          className="flex flex-wrap justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          {houseTypes.map((type, index) => (
            <button
              key={type.id}
              onClick={() => setActiveType(index)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                activeType === index
                  ? 'bg-[var(--color-primary-700)] text-white shadow-lg scale-105'
                  : 'bg-[var(--color-neutral-200)] text-[var(--color-text-primary)] hover:bg-[var(--color-neutral-300)]'
              }`}
            >
              {type.name}
            </button>
          ))}
        </motion.div>

        {/* Active House Type Display */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentType.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="grid lg:grid-cols-2 gap-12 items-start"
          >
            {/* Left: Image & Gallery */}
            <div className="space-y-6">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src={resolveImageUrl(currentType.image_url)}
                  alt={currentType.name}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_HOUSE_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 rounded-xl bg-[var(--color-primary-50)]">
                  <Maximize className="w-6 h-6 text-[var(--color-primary-600)] mx-auto mb-2" />
                  <p className="text-xs text-[var(--color-text-secondary)] mb-1">
                    Luas Bangunan
                  </p>
                  <p className="font-mono font-bold text-[var(--color-primary-700)]">
                    {currentType.building_area}
                  </p>
                </div>
                <div className="text-center p-4 rounded-xl bg-[var(--color-primary-50)]">
                  <Home className="w-6 h-6 text-[var(--color-primary-600)] mx-auto mb-2" />
                  <p className="text-xs text-[var(--color-text-secondary)] mb-1">Luas Tanah</p>
                  <p className="font-mono font-bold text-[var(--color-primary-700)]">
                    {currentType.land_area}
                  </p>
                </div>
                <div className="text-center p-4 rounded-xl bg-[var(--color-primary-50)]">
                  <Bed className="w-6 h-6 text-[var(--color-primary-600)] mx-auto mb-2" />
                  <p className="text-xs text-[var(--color-text-secondary)] mb-1">Kamar Tidur</p>
                  <p className="font-mono font-bold text-[var(--color-primary-700)]">
                    {currentType.bedrooms} Kamar Tidur
                  </p>
                </div>
                <div className="text-center p-4 rounded-xl bg-[var(--color-primary-50)]">
                  <Bath className="w-6 h-6 text-[var(--color-primary-600)] mx-auto mb-2" />
                  <p className="text-xs text-[var(--color-text-secondary)] mb-1">Kamar Mandi</p>
                  <p className="font-mono font-bold text-[var(--color-primary-700)]">
                    {currentType.bathrooms} Kamar Mandi
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Details */}
            <div className="space-y-8">
              {/* Category & Name */}
              <div>
                <p className="text-sm font-semibold text-[var(--color-primary-600)] mb-2">
                  {currentType.category}
                </p>
                <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] mb-4">
                  {currentType.name}
                </h3>
                <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed">
                  {currentType.tagline}
                </p>
              </div>

              {/* Specs */}
              {currentType.specs.length > 0 && (
                <div>
                  <h4 className="font-serif text-xl font-bold text-[var(--color-text-primary)] mb-4">
                    Spesifikasi Bangunan
                  </h4>
                  <ul className="space-y-3">
                    {currentType.specs.map((spec, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-[var(--color-primary-600)] mt-2 flex-shrink-0" />
                        <span className="text-[var(--color-text-secondary)]">{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Benefits */}
              {currentType.benefits.length > 0 && (
                <div>
                  <h4 className="font-serif text-xl font-bold text-[var(--color-text-primary)] mb-4">
                    Keuntungan Pembeli
                  </h4>
                  <ul className="space-y-3">
                    {currentType.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-[var(--color-success-light)] text-[var(--color-success-dark)] flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold">✓</span>
                        </div>
                        <span className="text-[var(--color-text-secondary)]">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button
                  variant="primary"
                  size="lg"
                  href={whatsappUrl(currentType)}
                  target="_blank"
                  rel="noopener noreferrer"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  className="flex-1"
                >
                  Tanya Tipe Ini
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    // Close modal first
                    setSelectedType(null);
                    // Then scroll to siteplan after a brief delay
                    setTimeout(() => {
                      const siteplanSection = document.getElementById('siteplan');
                      if (siteplanSection) {
                        siteplanSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }, 100);
                  }}
                  className="flex-1"
                >
                  Lihat Unit Tersedia
                </Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
