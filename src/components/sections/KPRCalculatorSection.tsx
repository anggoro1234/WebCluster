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
    <section id="simulasi" className="py-24 bg-gradient-to-br from-[#fafaf9] to-[#f5f1e8]">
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
            <span className="font-semibold">Rincian KPR</span>
          </motion.div>

          <motion.h2
            className="font-serif text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Skema Pembayaran KPR
          </motion.h2>
          <motion.p
            className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Rincian cicilan resmi untuk Tipe Delima (Rumah) dan Tipe Edelweiss (Kios)
          </motion.p>
        </div>

        {/* Table */}
        <motion.div
          className="max-w-6xl mx-auto px-2"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="bg-white rounded-2xl shadow-2xl overflow-x-auto border-2 border-[var(--color-primary-200)]">
            <table className="w-full text-sm md:text-base min-w-[1100px]">
              <thead>
                <tr className="bg-gradient-to-r from-[#f5f0e8] to-[#faf3e0]">
                  <th className="px-3 sm:px-4 md:px-6 py-4 md:py-5 text-center border-r border-[#e8dfc8]" rowSpan={2}>
                    <div className="font-bold text-[#9d7f56] text-xs sm:text-sm md:text-base">Tipe</div>
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center border-r border-[#e8dfc8]" colSpan={2}>
                    <div className="font-bold text-[#9d7f56] text-xs sm:text-sm md:text-base">Luas (m²)</div>
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 md:py-5 text-center border-r border-[#e8dfc8]" rowSpan={2}>
                    <div className="font-bold text-[#9d7f56] text-xs sm:text-sm md:text-base">Harga</div>
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 md:py-5 text-center border-r border-[#e8dfc8]" rowSpan={2}>
                    <div className="font-bold text-[#9d7f56] text-xs sm:text-sm md:text-base">Booking/<br/>Uang Muka</div>
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 md:py-5 text-center border-r border-[#e8dfc8]" rowSpan={2}>
                    <div className="font-bold text-[#9d7f56] text-xs sm:text-sm md:text-base">SBUM</div>
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 md:py-5 text-center border-r border-[#e8dfc8]" rowSpan={2}>
                    <div className="font-bold text-[#9d7f56] text-xs sm:text-sm md:text-base">KPR Bank</div>
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center" colSpan={4}>
                    <div className="font-bold text-[#9d7f56] text-xs sm:text-sm md:text-base">Angsuran KPR</div>
                  </th>
                </tr>
                <tr className="bg-gradient-to-r from-[#f5f0e8] to-[#faf3e0] border-t border-[#e8dfc8]">
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center border-r border-[#e8dfc8] text-xs sm:text-sm font-semibold text-[#b8956a]">Bangunan</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center border-r border-[#e8dfc8] text-xs sm:text-sm font-semibold text-[#b8956a]">Tanah</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center border-r border-[#e8dfc8] text-xs sm:text-sm font-semibold text-[#b8956a]">5 Thn</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center border-r border-[#e8dfc8] text-xs sm:text-sm font-semibold text-[#b8956a]">10 Thn</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center border-r border-[#e8dfc8] text-xs sm:text-sm font-semibold text-[#b8956a]">15 Thn</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 md:py-4 text-center text-xs sm:text-sm font-semibold text-[#b8956a]">20 Thn</th>
                </tr>
              </thead>
              <tbody>
                {/* Tipe Delima Row */}
                <tr className="hover:bg-[#fafaf9] transition-colors">
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <div className="font-bold text-sm md:text-base text-[#9d7f56]">Delima</div>
                    <div className="text-xs text-gray-600">(Rumah)</div>
                    <div className="font-bold text-base md:text-xl text-[#9d7f56] mt-1">33/60</div>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-semibold text-sm md:text-lg text-gray-700 border-r border-[#e8dfc8]">
                    33
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-semibold text-sm md:text-lg text-gray-700 border-r border-[#e8dfc8]">
                    60
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-base text-[#9d7f56] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp185jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-base text-[#b8956a] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp1,85jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <div className="relative inline-block">
                      <span className="line-through text-gray-400 font-semibold text-xs sm:text-sm whitespace-nowrap">Rp6jt</span>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-base text-[#9d7f56] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp179jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <span className="text-gray-400 text-sm">-</span>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-lg text-[#b8956a] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp1,93jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-lg text-[#b8956a] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp1,44jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-lg text-[#b8956a] whitespace-nowrap">
                    Rp1,20jt
                  </td>
                </tr>
                {/* Tipe Edelweiss Row */}
                <tr className="hover:bg-[#fafaf9] transition-colors border-t-2 border-[#e8dfc8]">
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <div className="font-bold text-sm md:text-base text-[#9d7f56]">Edelweiss</div>
                    <div className="text-xs text-gray-600">(Kios)</div>
                    <div className="font-bold text-base md:text-xl text-[#9d7f56] mt-1">24/28</div>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-semibold text-sm md:text-lg text-gray-700 border-r border-[#e8dfc8]">
                    24
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-semibold text-sm md:text-lg text-gray-700 border-r border-[#e8dfc8]">
                    28
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-base text-[#9d7f56] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp275jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-base text-[#b8956a] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp55jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <div className="relative inline-block">
                      <span className="text-gray-500 font-semibold text-xs sm:text-sm whitespace-nowrap">-</span>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center font-bold text-sm md:text-base text-[#9d7f56] border-r border-[#e8dfc8] whitespace-nowrap">
                    Rp220jt
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <div className="text-xs md:text-sm">
                      <div className="font-bold text-[#b8956a] whitespace-nowrap">Rp4,25jt</div>
                      <div className="text-[10px] text-gray-600">(1-60bln: 6%)</div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <div className="text-xs md:text-sm space-y-1">
                      <div className="font-bold text-[#b8956a] whitespace-nowrap">Rp2,44jt</div>
                      <div className="text-[10px] text-gray-600">(1-60: 6%)</div>
                      <div className="font-bold text-[#9d7f56] whitespace-nowrap">Rp2,68jt</div>
                      <div className="text-[10px] text-gray-600">(61-120: 9,99%)</div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center border-r border-[#e8dfc8]">
                    <div className="text-xs md:text-sm space-y-1">
                      <div className="font-bold text-[#b8956a] whitespace-nowrap">Rp1,86jt</div>
                      <div className="text-[10px] text-gray-600">(1-60: 6%)</div>
                      <div className="font-bold text-[#9d7f56] whitespace-nowrap">Rp2,21jt</div>
                      <div className="text-[10px] text-gray-600">(61-180: 9,99%)</div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 md:px-6 py-5 md:py-7 text-center">
                    <div className="text-xs md:text-sm space-y-1">
                      <div className="font-bold text-[#b8956a] whitespace-nowrap">Rp1,58jt</div>
                      <div className="text-[10px] text-gray-600">(1-60: 6%)</div>
                      <div className="font-bold text-[#9d7f56] whitespace-nowrap">Rp2,01jt</div>
                      <div className="text-[10px] text-gray-600">(61-240: 9,99%)</div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Notes */}
          <motion.div
            className="mt-8 bg-white rounded-xl p-6 border-2 border-[#f5f0e8] shadow-lg"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <div className="space-y-3 text-sm text-gray-700">
              <p className="flex items-start gap-2">
                <span className="text-[#b8956a] font-bold">•</span>
                <span><strong>Tipe Delima (Rumah):</strong> Bunga KPR 5% FLAT per tahun (subsidi pemerintah FLPP). Angsuran tetap sampai lunas.</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-[#b8956a] font-bold">•</span>
                <span><strong>Tipe Edelweiss (Kios):</strong> Bunga KPR bertahap - 6% untuk 60 bulan pertama, kemudian 9,99% hingga lunas (Non Subsidi).</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-[#b8956a] font-bold">•</span>
                <span><strong>SBUM (Surat Bukti Uang Muka):</strong> Gratis untuk program subsidi (Tipe Delima).</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-[#b8956a] font-bold">•</span>
                <span><strong>Uang Muka (DP):</strong> Rp 1.850.000 (Tipe Delima) / Rp 55.000.000 (Tipe Edelweiss Kios).</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-[#9d7f56] font-bold">✓</span>
                <span className="text-[#9d7f56]"><strong>Data Resmi:</strong> Ini bukan simulasi, tetapi rincian pembayaran resmi dari bank penyalur KPR.</span>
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
