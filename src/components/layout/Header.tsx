import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, MessageCircle, Phone } from 'lucide-react';
import { Button } from '../ui/Button';

interface HeaderProps {
  brandName: string;
  whatsappNumber: string;
}

export const Header: React.FC<HeaderProps> = ({ brandName, whatsappNumber }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigationItems = [
    { label: 'Beranda', href: '#beranda' },
    { label: 'Ringkasan', href: '#ringkasan' },
    { label: 'Tipe Rumah', href: '#tipe-rumah' },
    { label: 'Siteplan', href: '#siteplan' },
    { label: 'Simulasi KPR', href: '#simulasi' },
    { label: 'Lokasi', href: '#lokasi' },
  ];

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Halo ${brandName}, saya ingin informasi lebih lanjut.`
  )}`;

  const handleNavClick = (href: string) => {
    setIsMobileMenuOpen(false);
    // Smooth scroll will be handled by CSS
  };

  return (
    <>
      <motion.header
        className={`fixed top-0 left-0 right-0 z-[var(--z-fixed)] transition-all duration-300 ${
          isScrolled
            ? 'bg-white/98 shadow-md border-b border-[var(--color-border-light)]'
            : 'bg-gradient-to-b from-black/65 via-black/30 to-transparent'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container">
          <div className="flex items-center justify-between gap-4 h-20">
            {/* Logo/Brand */}
            <motion.a
              href="#beranda"
              className="flex items-center gap-3 shrink-0 group"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              {/* Logo Image */}
              <div className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all ${
                isScrolled ? 'drop-shadow-md' : 'drop-shadow-xl'
              }`}>
                <img 
                  src="/logoweb/Logo rumah pangestu property.jpeg" 
                  alt="Pangestu Property Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              
              {/* Brand Text */}
              <div className={`font-serif font-bold leading-tight transition-colors ${
                isScrolled
                  ? 'text-[var(--color-primary-700)]'
                  : 'text-white drop-shadow-lg'
              }`}>
                <div className="text-lg sm:text-xl xl:text-2xl tracking-tight">PANGESTU</div>
                <div className="text-sm sm:text-base xl:text-lg tracking-wider">PROPERTY</div>
              </div>
            </motion.a>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
              {navigationItems.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 xl:px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                    isScrolled
                      ? 'text-[var(--color-text-primary)] hover:bg-[var(--color-primary-100)] hover:text-[var(--color-primary-700)]'
                      : 'text-white hover:bg-white/20'
                  }`}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center shrink-0">
              <Button
                variant={isScrolled ? 'primary' : 'secondary'}
                size="sm"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                leftIcon={<MessageCircle className="w-4 h-4" />}
                className="whitespace-nowrap"
              >
                Hubungi Kami
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`lg:hidden p-2 rounded-lg transition-colors ${
                isScrolled
                  ? 'text-[var(--color-text-primary)] hover:bg-[var(--color-primary-100)]'
                  : 'text-white hover:bg-white/20'
              }`}
              whileTap={{ scale: 0.9 }}
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-[var(--z-modal-backdrop)] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Menu Panel */}
            <motion.div
              className="fixed top-20 right-0 w-full sm:w-80 bg-white shadow-2xl z-[var(--z-modal)] lg:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <nav className="p-6 space-y-2">
                {navigationItems.map((item, index) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    onClick={() => handleNavClick(item.href)}
                    className="block px-4 py-3 rounded-lg text-[var(--color-text-primary)] hover:bg-[var(--color-primary-100)] hover:text-[var(--color-primary-700)] font-medium transition-colors"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    {item.label}
                  </motion.a>
                ))}

                <motion.div
                  className="pt-4 border-t border-[var(--color-border-light)] space-y-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                >
                  <Button
                    variant="primary"
                    size="md"
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    leftIcon={<MessageCircle className="w-4 h-4" />}
                    className="w-full"
                  >
                    Hubungi via WhatsApp
                  </Button>
                </motion.div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
