import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calculator, TrendingUp, Home, DollarSign, Calendar, Percent } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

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
  pricing,
  whatsappNumber,
  brandName,
}) => {
  const [hargaRumah, setHargaRumah] = useState(pricing.subsidi_ceiling_price);
  const [dp, setDp] = useState(pricing.dp_amount);
  const [tenor, setTenor] = useState(20); // years
  const [bunga, setBunga] = useState(pricing.kpr_interest_rate);
  const [penghasilan, setPenghasilan] = useState(5000000);

  // Display values (formatted)
  const [hargaRumahDisplay, setHargaRumahDisplay] = useState(pricing.subsidi_ceiling_price.toLocaleString('id-ID'));
  const [dpDisplay, setDpDisplay] = useState(pricing.dp_amount.toLocaleString('id-ID'));
  const [penghasilanDisplay, setPenghasilanDisplay] = useState('5.000.000');

  const [results, setResults] = useState({
    pokokPinjaman: 0,
    cicilanPerBulan: 0,
    totalBayar: 0,
    totalBunga: 0,
    batasAngsuran: 0,
    minimalPenghasilan: 0,
    statusKelayakan: '',
  });

  useEffect(() => {
    calculateKPR();
  }, [hargaRumah, dp, tenor, bunga, penghasilan]);

  const calculateKPR = () => {
    const pokokPinjaman = Math.max(0, hargaRumah - dp);
    const tenorBulan = Math.max(1, tenor * 12);
    const bungaBulanan = Math.max(0, bunga) / 100 / 12;

    let cicilanPerBulan = 0;
    if (pokokPinjaman > 0) {
      if (bungaBulanan === 0) {
        cicilanPerBulan = pokokPinjaman / tenorBulan;
      } else {
        // Rumus Anuitas: M = P * [r(1+r)^n] / [(1+r)^n - 1]
        const factor = Math.pow(1 + bungaBulanan, tenorBulan);
        const pembilang = bungaBulanan * factor;
        const penyebut = factor - 1;
        cicilanPerBulan = penyebut > 0 ? pokokPinjaman * (pembilang / penyebut) : pokokPinjaman / tenorBulan;
      }
    }

    const totalBayar = cicilanPerBulan * tenorBulan;
    const totalBunga = Math.max(0, totalBayar - pokokPinjaman);

    // Batas angsuran maksimal 30% dari penghasilan
    const safePenghasilan = Math.max(0, penghasilan);
    const batasAngsuran = safePenghasilan * 0.3;
    const minimalPenghasilan = cicilanPerBulan / 0.3;

    let statusKelayakan = '';
    if (safePenghasilan <= 0) {
      statusKelayakan = 'Masukkan Penghasilan Bulanan';
    } else if (cicilanPerBulan <= batasAngsuran) {
      const persentase = ((cicilanPerBulan / safePenghasilan) * 100).toFixed(1);
      statusKelayakan = `Layak (${persentase}% dari penghasilan)`;
    } else {
      statusKelayakan = 'Perlu Penghasilan Lebih Tinggi';
    }

    setResults({
      pokokPinjaman,
      cicilanPerBulan,
      totalBayar,
      totalBunga,
      batasAngsuran,
      minimalPenghasilan,
      statusKelayakan,
    });
  };

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (value: number): string => {
    return value.toLocaleString('id-ID');
  };

  const parseFormattedNumber = (value: string): number => {
    // Remove all dots and parse as number
    const cleaned = value.replace(/\./g, '');
    return parseInt(cleaned) || 0;
  };

  const handleHargaRumahChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\./g, '');
    const numValue = parseInt(value) || 0;
    setHargaRumah(numValue);
    setHargaRumahDisplay(numValue.toLocaleString('id-ID'));
  };

  const handleDpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\./g, '');
    const numValue = parseInt(value) || 0;
    setDp(numValue);
    setDpDisplay(numValue.toLocaleString('id-ID'));
  };

  const handlePenghasilanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\./g, '');
    const numValue = parseInt(value) || 0;
    setPenghasilan(numValue);
    setPenghasilanDisplay(numValue.toLocaleString('id-ID'));
  };

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Halo ${brandName}, saya sudah melakukan simulasi KPR:\n\nHarga Rumah: ${formatRupiah(hargaRumah)}\nDP: ${formatRupiah(dp)}\nTenor: ${tenor} tahun\nCicilan per bulan: ${formatRupiah(results.cicilanPerBulan)}\n\nMohon informasi lebih lanjut dan verifikasi kelayakan KPR saya.`
  )}`;

  return (
    <section id="simulasi" className="py-24 bg-white">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-16">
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
            Hitung Cicilan KPR Anda
          </motion.h2>
          <motion.p
            className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Simulasi ini untuk gambaran awal. Angsuran final ditentukan oleh bank setelah ACC.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Left: Input Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card padding="lg" variant="elevated">
              <h3 className="font-serif text-2xl font-bold text-[var(--color-text-primary)] mb-6">
                Data Simulasi
              </h3>

              <div className="space-y-6">
                {/* Harga Rumah */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)] mb-2">
                    <Home className="w-4 h-4" />
                    Harga Rumah
                  </label>
                  <input
                    type="text"
                    value={hargaRumahDisplay}
                    onChange={handleHargaRumahChange}
                    className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-lg focus:border-[var(--color-primary-500)] focus:outline-none transition-colors font-mono text-right"
                    placeholder="0"
                  />
                  <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                    Maksimal subsidi: {formatRupiah(pricing.subsidi_ceiling_price)}
                  </p>
                </div>

                {/* Uang Muka (DP) */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)] mb-2">
                    <DollarSign className="w-4 h-4" />
                    Uang Muka (DP)
                  </label>
                  <input
                    type="text"
                    value={dpDisplay}
                    onChange={handleDpChange}
                    className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-lg focus:border-[var(--color-primary-500)] focus:outline-none transition-colors font-mono text-right"
                    placeholder="0"
                  />
                  <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                    DP Rp 0 tersedia untuk program subsidi
                  </p>
                </div>

                {/* Tenor */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)] mb-2">
                    <Calendar className="w-4 h-4" />
                    Tenor (Tahun): {tenor} tahun
                  </label>
                  <input
                    type="range"
                    value={tenor}
                    onChange={(e) => setTenor(Number(e.target.value))}
                    className="w-full h-2 bg-[var(--color-neutral-300)] rounded-lg appearance-none cursor-pointer accent-[var(--color-primary-600)]"
                    min="5"
                    max="25"
                    step="1"
                  />
                  <div className="flex justify-between text-xs text-[var(--color-text-tertiary)] mt-1">
                    <span>5 tahun</span>
                    <span>25 tahun</span>
                  </div>
                </div>

                {/* Suku Bunga */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)] mb-2">
                    <Percent className="w-4 h-4" />
                    Suku Bunga: {bunga}% per tahun
                  </label>
                  <input
                    type="range"
                    value={bunga}
                    onChange={(e) => setBunga(Number(e.target.value))}
                    className="w-full h-2 bg-[var(--color-neutral-300)] rounded-lg appearance-none cursor-pointer accent-[var(--color-primary-600)]"
                    min="3"
                    max="10"
                    step="0.5"
                  />
                  <div className="flex justify-between text-xs text-[var(--color-text-tertiary)] mt-1">
                    <span>3%</span>
                    <span>10%</span>
                  </div>
                  <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                    Subsidi FLPP: 5% FLAT (tidak naik)
                  </p>
                </div>

                {/* Penghasilan */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)] mb-2">
                    <TrendingUp className="w-4 h-4" />
                    Penghasilan per Bulan
                  </label>
                  <input
                    type="text"
                    value={penghasilanDisplay}
                    onChange={handlePenghasilanChange}
                    className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-lg focus:border-[var(--color-primary-500)] focus:outline-none transition-colors font-mono text-right"
                    placeholder="0"
                  />
                  <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                    Untuk cek kelayakan (cicilan max 30% penghasilan)
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Right: Results */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card padding="lg" variant="elevated">
              <h3 className="font-serif text-2xl font-bold text-[var(--color-text-primary)] mb-6">
                Hasil Simulasi
              </h3>

              <div className="space-y-6">
                {/* Cicilan Per Bulan - HIGHLIGHT */}
                <div className="bg-gradient-to-br from-[var(--color-primary-700)] to-[var(--color-primary-900)] rounded-xl p-6 text-white">
                  <p className="text-sm opacity-90 mb-2">Cicilan Per Bulan</p>
                  <p className="font-mono text-4xl font-bold">
                    {formatRupiah(results.cicilanPerBulan)}
                  </p>
                  <p className="text-xs opacity-75 mt-2">
                    Untuk {tenor} tahun ({tenor * 12} bulan)
                  </p>
                </div>

                {/* Detail Items */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-[var(--color-border-light)]">
                    <span className="text-[var(--color-text-secondary)]">
                      Pokok Pinjaman
                    </span>
                    <span className="font-mono font-semibold text-[var(--color-text-primary)]">
                      {formatRupiah(results.pokokPinjaman)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pb-3 border-b border-[var(--color-border-light)]">
                    <span className="text-[var(--color-text-secondary)]">Total Bunga</span>
                    <span className="font-mono font-semibold text-[var(--color-warning)]">
                      {formatRupiah(results.totalBunga)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pb-3 border-b border-[var(--color-border-light)]">
                    <span className="text-[var(--color-text-secondary)]">Total Bayar</span>
                    <span className="font-mono font-semibold text-[var(--color-text-primary)]">
                      {formatRupiah(results.totalBayar)}
                    </span>
                  </div>
                </div>

                {/* Kelayakan Status */}
                <div
                  className={`rounded-xl p-4 ${
                    results.cicilanPerBulan <= results.batasAngsuran
                      ? 'bg-[var(--color-success-light)] border-2 border-[var(--color-success)]'
                      : 'bg-[var(--color-warning-light)] border-2 border-[var(--color-warning)]'
                  }`}
                >
                  <p className="text-sm font-semibold mb-2">Status Kelayakan</p>
                  <p className="font-bold text-lg">{results.statusKelayakan}</p>
                  <div className="mt-3 pt-3 border-t border-current/20 space-y-1 text-sm">
                    <p>
                      Batas Angsuran (30%): {formatRupiah(results.batasAngsuran)}
                    </p>
                    <p>
                      Minimal Penghasilan: {formatRupiah(results.minimalPenghasilan)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* CTA */}
            <div className="bg-[var(--color-accent-200)] rounded-xl p-6 border-2 border-[var(--color-accent-400)]">
              <p className="text-sm text-[var(--color-primary-800)] font-medium mb-4">
                💡 <strong>Catatan Penting:</strong> Hasil simulasi ini hanya estimasi.
                Angsuran aktual akan ditentukan bank setelah proses verifikasi dan ACC.
              </p>
              <Button
                variant="primary"
                size="lg"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                Konsultasi & Ajukan KPR
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
