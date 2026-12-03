import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Clock, Navigation } from 'lucide-react';
import { Button } from '../ui/Button';

interface Proximity {
  time: string;
  place: string;
  detail: string;
}

interface LocationSectionProps {
  location: string;
  mapsQuery: string;
  mapsEmbedUrl?: string;
  proximity: Proximity[];
}

export const LocationSection: React.FC<LocationSectionProps> = ({
  location,
  mapsQuery,
  mapsEmbedUrl,
  proximity,
}) => {
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapsQuery
  )}`;

  return (
    <section id="lokasi" className="py-24 sm:py-32 bg-white scroll-mt-20">
      <div className="container px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-16 max-w-4xl mx-auto px-4">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)] mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <MapPin className="w-5 h-5" />
            <span className="font-semibold text-sm sm:text-base">Lokasi Strategis</span>
          </motion.div>

          <motion.h2
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-6 px-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            10 Menit ke Kampus IPB
          </motion.h2>
          <motion.p
            className="text-base sm:text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto mb-6 px-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            {location}
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row gap-3 justify-center px-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Button
              variant="outline"
              size="md"
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              leftIcon={<Navigation className="w-5 h-5" />}
              className="w-full sm:w-auto"
            >
              Buka di Google Maps
            </Button>
          </motion.div>
        </div>

        {/* Map */}
        <motion.div
          className="mb-16 rounded-2xl overflow-hidden shadow-2xl"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="aspect-[16/9] bg-[var(--color-neutral-200)]">
            {mapsEmbedUrl ? (
              <iframe
                src={mapsEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Lokasi Bumi Indah Lestari 2"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[var(--color-text-secondary)]">
                <div className="text-center">
                  <MapPin className="w-16 h-16 mx-auto mb-4 text-[var(--color-primary-500)]" />
                  <p className="text-lg font-semibold mb-2">Peta akan dimuat di sini</p>
                  <p className="text-sm">
                    Gunakan tombol di atas untuk membuka di Google Maps
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Proximity */}
        <div>
          <motion.h3
            className="font-serif text-3xl font-bold text-[var(--color-text-primary)] text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Akses Strategis ke Fasilitas Penting
          </motion.h3>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {proximity.map((prox, index) => (
              <motion.div
                key={index}
                className="bg-[var(--color-background-alt)] rounded-xl p-6 hover:shadow-lg transition-shadow"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className="flex items-start gap-4">
                  {/* Time Badge */}
                  <div className="flex-shrink-0 w-16 h-16 rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)] flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-2xl font-bold text-[var(--color-primary-700)]">
                        {prox.time}
                      </span>
                    </div>
                    <h4 className="font-serif text-xl font-bold text-[var(--color-text-primary)] mb-2">
                      {prox.place}
                    </h4>
                    <p className="text-[var(--color-text-secondary)] leading-relaxed">
                      {prox.detail}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Note */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <div className="inline-block px-6 py-4 rounded-xl bg-[var(--color-accent-200)] border-2 border-[var(--color-accent-400)]">
            <p className="text-[var(--color-primary-800)] font-semibold">
              🚌 <span className="font-normal">Dilalui jalur angkutan umum Bogor Barat - Stasiun Bogor</span>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
