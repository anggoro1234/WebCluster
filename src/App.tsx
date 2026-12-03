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
import { SiteplanSection } from './components/sections/SiteplanSection';
import { LocationSection } from './components/sections/LocationSection';
import { FAQSection } from './components/sections/FAQSection';
import { FloatingWhatsApp } from './components/ui/FloatingWhatsApp';
import './styles/design-tokens.css';

// Import property data
import propertyData from '../data.json';

type UnitStatus = 'Available' | 'Booked' | 'Sold';

function normalizeUnitStatus(status: string): UnitStatus {
  if (status === 'Booked' || status === 'Sold') return status;
  return 'Available';
}

export default function App() {
  const [data] = useState(() => ({
    ...propertyData,
    units: propertyData.units.map((u) => ({
      ...u,
      status: normalizeUnitStatus(u.status),
    })),
  }));

  // Fetch fresh data from API (future enhancement)
  useEffect(() => {
    // For now, use static data
    // In production, fetch from: fetch('/api/property-data')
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
                  Ciampea, Bogor · 10 Menit ke Kampus IPB · KPR Subsidi FLPP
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
                    {data.units.filter((u) => u.status === 'Available').length}+
                  </p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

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
                Skema Subsidi Jelas, Rumah Siap Huni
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
          houseTypes={data.house_types}
          whatsappNumber={data.project.whatsapp_number}
          brandName={data.project.brand_name}
        />

        {/* Siteplan Section */}
        <SiteplanSection
          units={data.units}
          whatsappNumber={data.project.whatsapp_number}
          brandName={data.project.brand_name}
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
