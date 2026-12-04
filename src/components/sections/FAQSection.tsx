import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, Plus, Minus, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface FAQItem {
  question: string;
  answer: string[];
}

interface FAQSectionProps {
  whatsappNumber: string;
  brandName: string;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ whatsappNumber, brandName }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      question: 'Berapa booking fee untuk mengamankan unit?',
      answer: [
        'Booking fee sebesar Rp 1.850.000 untuk langsung memilih dan mengamankan blok serta nomor kavling pilihan Anda.',
        'Booking fee bersifat non-refundable (tidak dapat dikembalikan).',
        'Booking fee akan menjadi bagian dari pembayaran rumah.',
      ],
    },
    {
      question: 'Apakah benar DP Rp 0 (tanpa uang muka)?',
      answer: [
        'Ya, untuk program KPR Subsidi FLPP, Anda bisa mendapatkan DP Rp 0.',
        'Tetap ada biaya awal seperti booking fee.',
        'Biaya peningkatan mutu (jika memilih paket upgrade dapur) bisa dicicil sebelum Akad Kredit.',
      ],
    },
    {
      question: 'Apa yang dimaksud dengan biaya peningkatan mutu?',
      answer: [
        'Biaya peningkatan mutu sebesar Rp 15.000.000 untuk upgrade dapur.',
        'Dapur tertutup lengkap dengan dak talang air, dak toren, wastafel, dan meja kompor.',
        'Biaya ini OPSIONAL dan bisa dicicil hingga sebelum Akad Kredit.',
        'Tanpa upgrade, rumah tetap bisa ditempati namun dapur masih standar.',
      ],
    },
    {
      question: 'Berapa cicilan per bulan untuk KPR Subsidi?',
      answer: [
        'Cicilan tergantung harga rumah, tenor, dan persetujuan bank.',
        'Contoh: harga Rp 179 juta, tenor 20 tahun, bunga 5% flat → cicilan sekitar Rp 1.198.000/bulan.',
        'Gunakan kalkulator KPR di website untuk simulasi sesuai kondisi Anda.',
      ],
    },
    {
      question: 'Apa syarat untuk mendapatkan KPR Subsidi?',
      answer: [
        'Belum pernah memiliki rumah.',
        'Belum pernah menerima subsidi KPR dari pemerintah.',
        'Penghasilan sesuai ketentuan bank (maksimal Rp 7 juta/bulan untuk KPR FLPP).',
        'SLIK OJK bersih (tidak ada tunggakan kredit).',
        'WNI dan berusia minimal 21 tahun.',
      ],
    },
    {
      question: 'Bagaimana proses pengecekan BI Checking?',
      answer: [
        'Pengecekan awal BI Checking (SLIK OJK) GRATIS.',
        'Cukup kirim foto KTP melalui WhatsApp.',
        'Tim kami akan bantu cek kelayakan Anda tanpa komitmen biaya.',
        'Proses ini membantu mengetahui peluang ACC sebelum melanjutkan ke tahap berikutnya.',
      ],
    },
    {
      question: 'Apakah rumah sudah siap huni?',
      answer: [
        'Rumah di Bumi Indah Lestari 2 sudah dilengkapi dapur tertutup.',
        'Dapur lengkap dengan dak talang air, dak toren, wastafel, dan meja kompor.',
        'Berbeda dengan perumahan subsidi umumnya yang masih terbuka.',
        'Rumah sudah bisa langsung ditempati tanpa renovasi besar-besaran.',
      ],
    },
    {
      question: 'Berapa lama proses dari booking hingga serah terima?',
      answer: [
        'Booking & BI Checking: 1-2 minggu.',
        'Pengajuan ke bank: 2-4 minggu.',
        'ACC Bank & pelunasan biaya awal: 1-2 minggu.',
        'Akad Kredit & serah terima kunci: 1-2 minggu.',
        'Total estimasi 2-3 bulan tergantung kelengkapan dokumen dan kecepatan proses bank.',
      ],
    },
    {
      question: 'Apakah bisa cash keras (tanpa KPR)?',
      answer: [
        'Ya, bisa. Pembayaran cash keras (tanpa KPR) tersedia.',
        'Pembayaran cash mendapat harga khusus.',
        'Proses lebih cepat tanpa melalui persetujuan bank.',
        'Hubungi tim kami untuk penawaran harga cash dan skema pembayarannya.',
      ],
    },
    {
      question: 'Lokasi perumahan dimana dan bagaimana aksesnya?',
      answer: [
        'Lokasi di Jl. KH. Abdul Fatah, Ciampea, Bogor.',
        'Hanya 10 menit ke Kampus IPB Dramaga.',
        '8 menit ke Pasar Ciampea.',
        'Dilalui jalur angkutan umum menuju Stasiun Bogor.',
        'Akses jalan mudah dan dekat dengan fasilitas umum.',
      ],
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Halo ${brandName}, saya memiliki pertanyaan yang belum terjawab di FAQ. Mohon bantuan informasinya.`
  )}`;

  return (
    <section className="py-24 bg-[var(--color-background-alt)]">
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)] mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <HelpCircle className="w-5 h-5" />
            <span className="font-semibold">Pertanyaan Umum</span>
          </motion.div>

          <motion.h2
            className="font-serif text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Frequently Asked Questions
          </motion.h2>
          <motion.p
            className="text-lg text-[var(--color-text-secondary)]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Temukan jawaban untuk pertanyaan yang sering ditanyakan
          </motion.p>
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              className="bg-white rounded-xl shadow-md overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              {/* Question Button */}
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[var(--color-primary-50)] transition-colors"
                aria-expanded={openIndex === index}
              >
                <span className="font-semibold text-[var(--color-text-primary)] flex-1">
                  {faq.question}
                </span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex-shrink-0"
                >
                  {openIndex === index ? (
                    <Minus className="w-5 h-5 text-[var(--color-primary-600)]" />
                  ) : (
                    <Plus className="w-5 h-5 text-[var(--color-primary-600)]" />
                  )}
                </motion.div>
              </button>

              {/* Answer */}
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-5 pt-2 border-t border-[var(--color-border-light)]">
                      <ul className="list-disc list-inside text-[var(--color-text-secondary)] leading-relaxed space-y-2">
                        {faq.answer.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          className="mt-12 text-center bg-gradient-to-br from-[var(--color-primary-700)] to-[var(--color-primary-900)] rounded-2xl p-8 text-white"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <HelpCircle className="w-12 h-12 mx-auto mb-4 opacity-90" />
          <h3 className="font-serif text-2xl font-bold mb-3">
            Masih Ada Pertanyaan?
          </h3>
          <p className="text-white/90 mb-6 max-w-md mx-auto">
            Tim kami siap membantu menjawab pertanyaan Anda dan memberikan informasi lebih detail
          </p>
          <Button
            variant="secondary"
            size="lg"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            leftIcon={<MessageCircle className="w-5 h-5" />}
          >
            Chat via WhatsApp
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
