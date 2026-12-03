import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ChevronDown, MessageCircle, Home } from 'lucide-react';
import { Button } from '../ui/Button';

interface HeroSectionProps {
  data: {
    brand_name: string;
    name: string;
    tagline: string;
    hero_title: string;
    hero_subtitle: string;
    hero_image: string;
    hero_video?: string;
    location: string;
    whatsapp_number: string;
  };
}

export const HeroSection: React.FC<HeroSectionProps> = ({ data }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 1.1]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Auto-play blocked, that's okay
      });
    }
  }, []);

  const handleScrollIndicator = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth',
    });
  };

  const whatsappUrl = `https://wa.me/${data.whatsapp_number}?text=${encodeURIComponent(
    `Halo ${data.brand_name}, saya tertarik dengan ${data.name}. Mohon informasi lebih lanjut mengenai tipe rumah dan ketersediaan unit.`
  )}`;

  return (
    <section
      ref={sectionRef}
      className="relative h-screen min-h-[600px] w-full overflow-hidden bg-[var(--color-neutral-900)]"
      id="beranda"
    >
      {/* Video/Image Background */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{ scale, opacity }}
      >
        {data.hero_video ? (
          <>
            {/* Fallback Image */}
            {!videoLoaded && (
              <img
                src={data.hero_image}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            
            {/* Video */}
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={data.hero_image}
              onLoadedData={() => setVideoLoaded(true)}
            >
              <source src={data.hero_video} type="video/mp4" />
            </video>
          </>
        ) : (
          <img
            src={data.hero_image}
            alt={data.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/20" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container">
          <motion.div
            className="max-w-4xl"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Brand Kicker */}
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Home className="w-4 h-4 text-[var(--color-accent-200)]" />
              <span className="text-sm font-medium text-white/90 tracking-wide">
                PERUMAHAN SUBSIDI · BOGOR
              </span>
            </motion.div>

            {/* Main Brand */}
            <motion.h1
              className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-4 leading-none tracking-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              {data.brand_name}
            </motion.h1>

            {/* Project Name */}
            <motion.div
              className="mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <h2 className="text-2xl md:text-3xl font-sans font-semibold text-[var(--color-accent-200)] mb-3">
                {data.name}
              </h2>
              <p className="text-xl md:text-2xl text-white/90 font-light leading-relaxed">
                {data.tagline}
              </p>
            </motion.div>

            {/* Description */}
            <motion.p
              className="text-lg md:text-xl text-white/80 max-w-2xl mb-8 leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              {data.hero_subtitle}
            </motion.p>

            {/* CTAs */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2 }}
            >
              <Button
                size="lg"
                variant="primary"
                href="#siteplan"
                leftIcon={<Home className="w-5 h-5" />}
              >
                Pilih Unit & Booking
              </Button>
              <Button
                size="lg"
                variant="secondary"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                leftIcon={<MessageCircle className="w-5 h-5" />}
              >
                Hubungi Marketing
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.button
        onClick={handleScrollIndicator}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 group cursor-pointer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.6 }}
        whileHover={{ scale: 1.1 }}
        aria-label="Scroll untuk melihat informasi lebih lanjut"
      >
        <span className="text-xs text-white/60 font-mono tracking-widest uppercase">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="w-6 h-6 text-white/80 group-hover:text-white transition-colors" />
        </motion.div>
      </motion.button>
    </section>
  );
};
