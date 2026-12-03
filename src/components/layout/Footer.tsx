import React from 'react';
import { motion } from 'motion/react';
import { Home, Phone, Mail, MapPin, Instagram, Facebook, MessageCircle } from 'lucide-react';

interface FooterProps {
  brandName: string;
  projectName: string;
  location: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  email?: string;
  instagram?: string;
  facebook?: string;
}

export const Footer: React.FC<FooterProps> = ({
  brandName,
  projectName,
  location,
  whatsappNumber,
  whatsappDisplay,
  email,
  instagram,
  facebook,
}) => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { label: 'Beranda', href: '#beranda' },
    { label: 'Ringkasan', href: '#ringkasan' },
    { label: 'Tipe Rumah', href: '#tipe-rumah' },
    { label: 'Siteplan', href: '#siteplan' },
    { label: 'Simulasi KPR', href: '#simulasi' },
    { label: 'Lokasi', href: '#lokasi' },
  ];

  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  return (
    <footer className="bg-[var(--color-neutral-900)] text-white">
      <div className="container py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="font-serif text-2xl font-bold mb-4">{brandName}</h3>
            <p className="text-white/80 mb-4 leading-relaxed">
              {projectName} - Perumahan subsidi siap huni dengan dapur tertutup di Ciampea, Bogor.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {instagram && (
                <a
                  href={`https://instagram.com/${instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {facebook && (
                <a
                  href={`https://facebook.com/${facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#25D366] hover:bg-[#20BA5A] flex items-center justify-center transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h4 className="font-semibold text-lg mb-4">Navigasi</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-white/80 hover:text-white hover:pl-2 transition-all inline-block"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="font-semibold text-lg mb-4">Informasi</h4>
            <ul className="space-y-3">
              <li>
                <a href="#tipe-rumah" className="text-white/80 hover:text-white hover:pl-2 transition-all inline-block">
                  Tipe Rumah
                </a>
              </li>
              <li>
                <a href="#simulasi" className="text-white/80 hover:text-white hover:pl-2 transition-all inline-block">
                  Simulasi KPR
                </a>
              </li>
              <li>
                <a href="#siteplan" className="text-white/80 hover:text-white hover:pl-2 transition-all inline-block">
                  Ketersediaan Unit
                </a>
              </li>
              <li>
                <a href="#lokasi" className="text-white/80 hover:text-white hover:pl-2 transition-all inline-block">
                  Lokasi & Akses
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h4 className="font-semibold text-lg mb-4">Hubungi Kami</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5 text-[var(--color-accent-200)]" />
                <span className="text-white/80 text-sm leading-relaxed">{location}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 flex-shrink-0 text-[var(--color-accent-200)]" />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 hover:text-white transition-colors"
                >
                  {whatsappDisplay}
                </a>
              </li>
              {email && (
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 flex-shrink-0 text-[var(--color-accent-200)]" />
                  <a
                    href={`mailto:${email}`}
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    {email}
                  </a>
                </li>
              )}
            </ul>

            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-sm text-white/60 mb-3">Jam Operasional</p>
              <p className="text-white/80 text-sm">Setiap Hari</p>
              <p className="text-white/80 text-sm">08.00 - 17.00 WIB</p>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          className="pt-8 border-t border-white/10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/60">
            <p>
              © {currentYear} {brandName}. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-white transition-colors">
                Syarat & Ketentuan
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Kebijakan Privasi
              </a>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-xs text-white/50 text-center max-w-4xl mx-auto leading-relaxed">
              <strong>Disclaimer:</strong> Semua informasi harga, spesifikasi, dan fasilitas dapat
              berubah sewaktu-waktu tanpa pemberitahuan sebelumnya. Gambar dan ilustrasi yang
              ditampilkan adalah untuk referensi saja dan dapat berbeda dengan kondisi aktual.
              Simulasi KPR adalah estimasi dan persetujuan final tergantung kebijakan bank penyalur
              KPR. Untuk informasi terkini dan penawaran resmi, silakan hubungi tim marketing kami.
            </p>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};
