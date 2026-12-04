import React from 'react';
import { motion } from 'motion/react';
import { Calculator } from 'lucide-react';
import { Button } from '../ui/Button';

interface KPRCalculatorProps {
  pricing: {
    subsidi_ceiling_price: number;
    kpr_interest_rate: number;
    booking_fee: number;
    dp_amount: number;
    quality_upgrade_fee: number;
    installment_max_months: number;
    default_installment_months: number;
  };
  whatsappNumber: string;
  brandName: string;
}

export const KPRCalculatorSection: React.FC<KPRCalculatorProps> = ({
  whatsappNumber,
  brandName,
}) => {
  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Halo ${brandName}, saya tertarik dengan simulasi KPR Tipe Delima. Mohon informasi lebih lanjut mengenai proses pengajuan KPR.`
  )}`;

  return (
    <section id="simulasi" className="py-24 bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)] mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Calculator className="w-5 h-5" />
            <span className="font-semibold">Simulasi KPR</span>
          </motion.div>

          <motion.h2
            className="font-serif text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Simulasi KPR Tipe Delima
          </motion.h2>
          <motion.p
            className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Simulasi angsuran KPR dengan bunga subsidi FLAT 5% per tahun
          </motion.p>
        </div>

        {/* Table */}
        <motion.div
          className="max-w-5xl mx-auto px-2"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-[var(--color-primary-200)]">
            {/* Remove overflow-x-auto so table is fully visible */}
            <table className="w-full text-xs sm:text-sm md:text-base">
              <thead>
                <tr className="bg-gradient-to-r from-green-100 to-cyan-100">
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-4 text-center border-r border-gray-300" rowSpan={2}>
                    <div className="font-bold text-gray-800 text-[10px] sm:text-xs md:text-base">Type</div>
                  </th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-3 text-center border-r border-gray-300" colSpan={2}>
                    <div className="font-bold text-gray-800 text-[10px] sm:text-xs md:text-base">Luas (m²)</div>
                  </th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-4 text-center border-r border-gray-300" rowSpan={2}>
                    <div className="font-bold text-gray-800 text-[10px] sm:text-xs md:text-base">Harga</div>
                  </th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-4 text-center border-r border-gray-300" rowSpan={2}>
                    <div className="font-bold text-gray-800 text-[10px] sm:text-xs md:text-base">Booking/<br/>Uang Muka</div>
                  </th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-4 text-center border-r border-gray-300" rowSpan={2}>
                    <div className="font-bold text-gray-800 text-[10px] sm:text-xs md:text-base">SBUM</div>
                  </th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-4 text-center border-r border-gray-300" rowSpan={2}>
                    <div className="font-bold text-gray-800 text-[10px] sm:text-xs md:text-base">KPR Bank</div>
                  </th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-3 text-center" colSpan={3}>
                    <div className="font-bold text-gray-800 text-[10px] sm:text-xs md:text-base">Angsuran KPR</div>
                  </th>
                </tr>
                <tr className="bg-gradient-to-r from-green-100 to-cyan-100 border-t border-gray-300">
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-3 text-center border-r border-gray-300 text-[9px] sm:text-xs font-semibold text-gray-700">Bangunan</th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-3 text-center border-r border-gray-300 text-[9px] sm:text-xs font-semibold text-gray-700">Tanah</th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-3 text-center border-r border-gray-300 text-[9px] sm:text-xs font-semibold text-gray-700">10 Thn</th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-3 text-center border-r border-gray-300 text-[9px] sm:text-xs font-semibold text-gray-700">15 Thn</th>
                  <th className="px-1 sm:px-2 md:px-4 py-2 md:py-3 text-center text-[9px] sm:text-xs font-semibold text-gray-700">20 Thn</th>
                </tr>
              </thead>
              <tbody>
                <tr className="hover:bg-green-50 transition-colors">
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-bold text-sm md:text-xl text-gray-800 border-r border-gray-200">
                    33/60
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-semibold text-xs md:text-lg text-gray-700 border-r border-gray-200">
                    33
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-semibold text-xs md:text-lg text-gray-700 border-r border-gray-200">
                    60
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-bold text-[10px] sm:text-sm md:text-base text-green-700 border-r border-gray-200 whitespace-nowrap">
                    Rp185jt
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-bold text-[10px] sm:text-sm md:text-base text-blue-700 border-r border-gray-200 whitespace-nowrap">
                    Rp1,85jt
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center border-r border-gray-200">
                    <div className="relative inline-block">
                      <span className="line-through text-red-600 font-semibold text-[9px] sm:text-xs whitespace-nowrap">Rp6jt</span>
                    </div>
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-bold text-[10px] sm:text-sm md:text-base text-purple-700 border-r border-gray-200 whitespace-nowrap">
                    Rp179jt
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-bold text-[11px] sm:text-base md:text-lg text-orange-600 border-r border-gray-200 whitespace-nowrap">
                    Rp1,93jt
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-bold text-[11px] sm:text-base md:text-lg text-orange-600 border-r border-gray-200 whitespace-nowrap">
                    Rp1,44jt
                  </td>
                  <td className="px-1 sm:px-2 md:px-4 py-3 md:py-6 text-center font-bold text-[11px] sm:text-base md:text-lg text-orange-600 whitespace-nowrap">
                    Rp1,20jt
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Notes */}
          <motion.div
            className="mt-8 bg-white rounded-xl p-6 border-2 border-blue-200 shadow-lg"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <div className="space-y-3 text-sm text-gray-700">
              <p className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span><strong>Bunga KPR:</strong> 5% FLAT per tahun (subsidi pemerintah FLPP)</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span><strong>SBUM (Surat Bukti Uang Muka):</strong> Gratis untuk program subsidi</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span><strong>Total Biaya Awal:</strong> Booking Fee Rp 1.850.000 + Biaya Peningkatan Mutu Rp 15.000.000 (bisa dicicil)</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-orange-600 font-bold">⚠</span>
                <span className="text-orange-700"><strong>Catatan:</strong> Simulasi ini untuk gambaran awal. Angsuran final ditentukan oleh bank setelah ACC.</span>
              </p>
            </div>
          </motion.div>

          {/* CTA Button */}
          <motion.div
            className="mt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <Button
              variant="primary"
              size="lg"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg px-8 py-4"
            >
              Konsultasi & Ajukan KPR via WhatsApp
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
