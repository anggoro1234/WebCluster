import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';

interface JourneyStep {
  step: string;
  title: string;
  description: string;
}

interface BuyerJourneySectionProps {
  journey: JourneyStep[];
}

export const BuyerJourneySection: React.FC<BuyerJourneySectionProps> = ({ journey }) => {
  return (
    <section className="py-24 bg-[var(--color-background-alt)]">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.p
            className="text-sm font-semibold text-[var(--color-primary-600)] mb-3 tracking-wide uppercase"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Alur Pembelian
          </motion.p>
          <motion.h2
            className="font-serif text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Tiga Langkah Mudah Punya Rumah
          </motion.h2>
          <motion.p
            className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Proses pembelian yang transparan tanpa biaya tersembunyi
          </motion.p>
        </div>

        {/* Journey Steps */}
        <div className="max-w-4xl mx-auto space-y-8">
          {journey.map((step, index) => (
            <motion.div
              key={index}
              className="relative"
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
            >
              {/* Connector Line */}
              {index < journey.length - 1 && (
                <div className="absolute left-8 top-20 bottom-0 w-0.5 bg-gradient-to-b from-[var(--color-primary-500)] to-[var(--color-primary-200)]" />
              )}

              {/* Step Card */}
              <div className="relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-start gap-6">
                  {/* Step Number Circle */}
                  <div className="relative flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--color-primary-600)] to-[var(--color-primary-800)] text-white flex items-center justify-center shadow-lg">
                      <span className="font-mono text-2xl font-bold">{step.step}</span>
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-[var(--color-success)] rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 pt-1">
                    <h3 className="font-serif text-2xl font-bold text-[var(--color-text-primary)] mb-3">
                      {step.title}
                    </h3>
                    <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Decorative Element */}
                <div className="absolute top-8 right-8 w-24 h-24 bg-gradient-to-br from-[var(--color-primary-100)] to-transparent rounded-full opacity-30 blur-2xl" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom Note */}
        <motion.div
          className="mt-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <div className="inline-block px-6 py-4 rounded-xl bg-[var(--color-accent-200)] border-2 border-[var(--color-accent-400)]">
            <p className="text-[var(--color-primary-800)] font-semibold">
              💡 <span className="font-normal">Total biaya all-in bisa dicicil sebelum Akad Kredit</span>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
