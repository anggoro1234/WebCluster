import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Home, Maximize, X, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface Unit {
  id: string;
  block: string;
  number: string;
  house_type_id: string;
  house_type_name: string;
  dimensions: string;
  position: string;
  status: 'Available' | 'Booked' | 'Sold';
}

interface SiteplanSectionProps {
  units: Unit[];
  whatsappNumber: string;
  brandName: string;
}

export const SiteplanSection: React.FC<SiteplanSectionProps> = ({
  units,
  whatsappNumber,
  brandName,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [filterStatus, setFilterStatus] = useState<'All' | 'Available' | 'Booked' | 'Sold'>(
    'All'
  );
  const [filterBlock, setFilterBlock] = useState<string>('All');

  // Get unique blocks
  const blocks = ['All', ...Array.from(new Set(units.map((u) => u.block)))];

  // Filter units
  const filteredUnits = units.filter((unit) => {
    const statusMatch = filterStatus === 'All' || unit.status === filterStatus;
    const blockMatch = filterBlock === 'All' || unit.block === filterBlock;
    return statusMatch && blockMatch;
  });

  // Count by status
  const availableCount = units.filter((u) => u.status === 'Available').length;
  const bookedCount = units.filter((u) => u.status === 'Booked').length;
  const soldCount = units.filter((u) => u.status === 'Sold').length;

  const getStatusColor = (status: Unit['status']) => {
    switch (status) {
      case 'Available':
        return 'bg-[var(--color-success)] hover:bg-[var(--color-success-dark)]';
      case 'Booked':
        return 'bg-[var(--color-warning)] hover:bg-[var(--color-warning-dark)]';
      case 'Sold':
        return 'bg-[var(--color-neutral-400)] cursor-not-allowed';
    }
  };

  const getStatusBadgeColor = (status: Unit['status']) => {
    switch (status) {
      case 'Available':
        return 'bg-[var(--color-success-light)] text-[var(--color-success-dark)] border-[var(--color-success)]';
      case 'Booked':
        return 'bg-[var(--color-warning-light)] text-[var(--color-warning-dark)] border-[var(--color-warning)]';
      case 'Sold':
        return 'bg-[var(--color-neutral-200)] text-[var(--color-neutral-700)] border-[var(--color-neutral-400)]';
    }
  };

  const whatsappUrl = (unit: Unit) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      `Halo ${brandName}, saya tertarik dengan:\n\nBlok: ${unit.block}\nNomor: ${unit.number}\nTipe: ${unit.house_type_name}\nDimensi: ${unit.dimensions}\n\nMohon informasi ketersediaan dan proses booking.`
    )}`;

  return (
    <section id="siteplan" className="py-24 bg-[var(--color-background-alt)]">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)] mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <MapPin className="w-5 h-5" />
            <span className="font-semibold">Siteplan & Unit</span>
          </motion.div>

          <motion.h2
            className="font-serif text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Pilih Unit Favorit Anda
          </motion.h2>
          <motion.p
            className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Langsung pilih blok dan nomor kavling yang sesuai preferensi Anda
          </motion.p>
        </div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-3 gap-6 max-w-3xl mx-auto mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="bg-[var(--color-success-light)] border-2 border-[var(--color-success)] rounded-xl p-6 text-center">
            <p className="text-sm font-medium text-[var(--color-success-dark)] mb-2">
              Tersedia
            </p>
            <p className="font-mono text-3xl font-bold text-[var(--color-success-dark)]">
              {availableCount}
            </p>
          </div>
          <div className="bg-[var(--color-warning-light)] border-2 border-[var(--color-warning)] rounded-xl p-6 text-center">
            <p className="text-sm font-medium text-[var(--color-warning-dark)] mb-2">
              Dibooking
            </p>
            <p className="font-mono text-3xl font-bold text-[var(--color-warning-dark)]">
              {bookedCount}
            </p>
          </div>
          <div className="bg-[var(--color-neutral-200)] border-2 border-[var(--color-neutral-400)] rounded-xl p-6 text-center">
            <p className="text-sm font-medium text-[var(--color-neutral-700)] mb-2">Terjual</p>
            <p className="font-mono text-3xl font-bold text-[var(--color-neutral-700)]">
              {soldCount}
            </p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="bg-white rounded-xl p-6 shadow-md mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Status Filter */}
            <div className="flex-1">
              <label className="text-sm font-semibold text-[var(--color-text-primary)] mb-2 block">
                Filter Status
              </label>
              <div className="flex flex-wrap gap-2">
                {(['All', 'Available', 'Booked', 'Sold'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      filterStatus === status
                        ? 'bg-[var(--color-primary-700)] text-white shadow-md'
                        : 'bg-[var(--color-neutral-200)] text-[var(--color-text-primary)] hover:bg-[var(--color-neutral-300)]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Block Filter */}
            <div className="flex-1">
              <label className="text-sm font-semibold text-[var(--color-text-primary)] mb-2 block">
                Filter Blok
              </label>
              <div className="flex flex-wrap gap-2">
                {blocks.map((block) => (
                  <button
                    key={block}
                    onClick={() => setFilterBlock(block)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      filterBlock === block
                        ? 'bg-[var(--color-primary-700)] text-white shadow-md'
                        : 'bg-[var(--color-neutral-200)] text-[var(--color-text-primary)] hover:bg-[var(--color-neutral-300)]'
                    }`}
                  >
                    {block}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Unit Grid */}
        <motion.div
          className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          {filteredUnits.map((unit, index) => (
            <motion.button
              key={unit.id}
              onClick={() => unit.status === 'Available' && setSelectedUnit(unit)}
              className={`relative group ${getStatusColor(unit.status)} text-white rounded-xl p-6 transition-all ${
                unit.status !== 'Sold' ? 'cursor-pointer' : ''
              }`}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.3, delay: index * 0.02 }}
              whileHover={unit.status !== 'Sold' ? { scale: 1.05, y: -5 } : {}}
              disabled={unit.status === 'Sold'}
            >
              {/* Status Badge */}
              <div
                className={`absolute top-2 right-2 px-2 py-1 rounded-md text-xs font-semibold ${getStatusBadgeColor(
                  unit.status
                )} bg-white`}
              >
                {unit.status}
              </div>

              {/* Unit Info */}
              <div className="text-left mt-4">
                <p className="text-sm opacity-90 mb-1">{unit.block}</p>
                <p className="font-mono text-2xl font-bold mb-2">{unit.number}</p>
                <p className="text-xs opacity-75 mb-1">{unit.house_type_name}</p>
                <p className="text-xs opacity-75">{unit.dimensions}</p>
              </div>

              {/* Hover Icon */}
              {unit.status === 'Available' && (
                <Home className="absolute bottom-4 right-4 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </motion.button>
          ))}
        </motion.div>

        {/* No Results */}
        {filteredUnits.length === 0 && (
          <div className="text-center py-12">
            <p className="text-[var(--color-text-secondary)] text-lg">
              Tidak ada unit yang sesuai filter
            </p>
          </div>
        )}
      </div>

      {/* Unit Detail Modal */}
      <AnimatePresence>
        {selectedUnit && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-[var(--z-modal-backdrop)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUnit(null)}
            />

            {/* Modal */}
            <motion.div
              className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl bg-white rounded-2xl shadow-2xl z-[var(--z-modal)] overflow-hidden"
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ type: 'spring', damping: 25 }}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-[var(--color-primary-700)] to-[var(--color-primary-900)] text-white p-6">
                <button
                  onClick={() => setSelectedUnit(null)}
                  className="absolute top-4 right-4 p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
                <h3 className="font-serif text-3xl font-bold mb-2">
                  {selectedUnit.block} - {selectedUnit.number}
                </h3>
                <p className="text-white/90">{selectedUnit.house_type_name}</p>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[var(--color-primary-50)] rounded-lg p-4">
                    <p className="text-sm text-[var(--color-text-secondary)] mb-1">Dimensi</p>
                    <p className="font-mono font-bold text-[var(--color-primary-700)]">
                      {selectedUnit.dimensions}
                    </p>
                  </div>
                  <div className="bg-[var(--color-primary-50)] rounded-lg p-4">
                    <p className="text-sm text-[var(--color-text-secondary)] mb-1">Posisi</p>
                    <p className="font-semibold text-[var(--color-primary-700)]">
                      {selectedUnit.position}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div
                  className={`rounded-lg p-4 border-2 ${getStatusBadgeColor(
                    selectedUnit.status
                  )}`}
                >
                  <p className="text-sm mb-1">Status Unit</p>
                  <p className="text-2xl font-bold">{selectedUnit.status}</p>
                </div>

                {/* CTA */}
                <div className="space-y-3">
                  <Button
                    variant="primary"
                    size="lg"
                    href={whatsappUrl(selectedUnit)}
                    target="_blank"
                    rel="noopener noreferrer"
                    leftIcon={<MessageCircle className="w-5 h-5" />}
                    className="w-full"
                  >
                    Booking Unit Ini via WhatsApp
                  </Button>
                  <p className="text-xs text-center text-[var(--color-text-tertiary)]">
                    Booking fee: Rp 1.850.000 untuk mengamankan unit pilihan Anda
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};
