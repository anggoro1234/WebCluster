import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Phone, Home, Bed, Bath, Maximize, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import Property3DViewer from '../components/sections/Property3DViewer';

interface HouseType {
  id: string;
  name: string;
  category: string;
  tagline: string;
  building_area: string;
  land_area: string;
  dimensions: string;
  bedrooms: number;
  bathrooms: number;
  image_url: string;
  floor_plan_image?: string;
  specs: string[];
  benefits: string[];
}

interface ProjectData {
  project: {
    name: string;
    brand_name: string;
    whatsapp_number: string;
    whatsapp_display: string;
  };
  house_types: HouseType[];
}

const FALLBACK_HOUSE_IMAGE = '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg';

// Helper to navigate
function navigateTo(path: string) {
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// Helper to get typeId from URL
function getTypeIdFromUrl(): string | null {
  const match = window.location.pathname.match(/^\/tipe-rumah\/([^/]+)$/);
  return match ? match[1] : null;
}

export default function HouseTypeDetail() {
  const typeId = getTypeIdFromUrl();
  const [data, setData] = useState<ProjectData | null>(null);
  const [houseType, setHouseType] = useState<HouseType | null>(null);

  useEffect(() => {
    // Load data from bundled JSON
    import('../../data.json').then((module) => {
      const projectData = module.default as ProjectData;
      setData(projectData);
      const type = projectData.house_types.find((t) => t.id === typeId);
      setHouseType(type || null);
    });
  }, [typeId]);

  const resolveImageUrl = (url: string): string => {
    const trimmed = (url || '').trim();
    if (!trimmed) return FALLBACK_HOUSE_IMAGE;
    if (/^(https?:\/\/|data:image\/|blob:|\/)/i.test(trimmed)) {
      return trimmed;
    }
    return `/${trimmed}`;
  };

  const whatsappUrl = () => {
    if (!data || !houseType) return '#';
    return `https://wa.me/${data.project.whatsapp_number}?text=${encodeURIComponent(
      `Halo ${data.project.brand_name}, saya tertarik dengan ${houseType.name}. Mohon informasi lebih lanjut mengenai tipe ini.`
    )}`;
  };

  if (!data || !houseType) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#b8956a] mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat detail tipe rumah...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigateTo('/')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-semibold">Kembali ke Beranda</span>
            </button>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-colors shadow-md"
            >
              <Phone className="w-4 h-4" />
              Hubungi Kami
            </a>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-[#f5f0e8] text-sm font-semibold mb-2 uppercase tracking-wide">
              {houseType.category}
            </p>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{houseType.name}</h1>
            <p className="text-xl text-[#f5f0e8] max-w-3xl">{houseType.tagline}</p>
          </motion.div>
        </div>
      </div>

      {/* Interactive 3D model: specific to the selected property type */}
      <div className="container mx-auto px-4 pt-10">
        <Property3DViewer
          typeId={houseType.id}
          typeName={houseType.name}
          buildingArea={houseType.building_area}
          landArea={houseType.land_area}
        />
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          
          {/* Left Column: Images */}
          <div className="space-y-6">
            {/* Main Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl overflow-hidden shadow-2xl"
            >
              <img
                src={resolveImageUrl(houseType.image_url)}
                alt={houseType.name}
                className="w-full h-auto"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_HOUSE_IMAGE;
                }}
              />
            </motion.div>

            {/* Floor Plan */}
            {houseType.floor_plan_image && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden"
              >
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    Denah Isi Dalam Rumah
                  </h3>
                </div>
                <div className="p-6">
                  <img
                    src={resolveImageUrl(houseType.floor_plan_image)}
                    alt={`Denah ${houseType.name}`}
                    className="w-full h-auto"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              </motion.div>
            )}

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              <div className="bg-white rounded-xl p-5 text-center shadow-md border border-gray-100">
                <Maximize className="w-8 h-8 text-[#b8956a] mx-auto mb-2" />
                <p className="text-xs text-gray-600 mb-1">Luas Bangunan</p>
                <p className="font-bold text-gray-900 text-lg">{houseType.building_area}</p>
              </div>
              <div className="bg-white rounded-xl p-5 text-center shadow-md border border-gray-100">
                <Home className="w-8 h-8 text-[#b8956a] mx-auto mb-2" />
                <p className="text-xs text-gray-600 mb-1">Luas Tanah</p>
                <p className="font-bold text-gray-900 text-lg">{houseType.land_area}</p>
              </div>
              <div className="bg-white rounded-xl p-5 text-center shadow-md border border-gray-100">
                <Bed className="w-8 h-8 text-[#b8956a] mx-auto mb-2" />
                <p className="text-xs text-gray-600 mb-1">Kamar Tidur</p>
                <p className="font-bold text-gray-900 text-lg">{houseType.bedrooms}</p>
              </div>
              <div className="bg-white rounded-xl p-5 text-center shadow-md border border-gray-100">
                <Bath className="w-8 h-8 text-[#b8956a] mx-auto mb-2" />
                <p className="text-xs text-gray-600 mb-1">Kamar Mandi</p>
                <p className="font-bold text-gray-900 text-lg">{houseType.bathrooms}</p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Details */}
          <div className="space-y-8">
            
            {/* Spesifikasi Bangunan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#f5f0e8] flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#b8956a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                Spesifikasi Bangunan
              </h2>
              <ul className="space-y-3">
                {houseType.specs.map((spec, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-700">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Keuntungan Pembelian */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-lg p-8 border border-green-200"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                Keuntungan Pembelian
              </h2>
              <ul className="space-y-4">
                {houseType.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold">✓</span>
                    </div>
                    <span className="text-gray-800 font-medium">{benefit}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* CTA Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="bg-[#b8956a] rounded-2xl shadow-xl p-8 text-white"
            >
              <h3 className="text-2xl font-bold mb-3">Tertarik dengan {houseType.name}?</h3>
              <p className="text-[#f5f0e8] mb-6">
                Hubungi kami sekarang untuk informasi lebih lanjut dan jadwalkan kunjungan lokasi.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-white text-[#b8956a] hover:bg-[#f5f0e8] px-6 py-3 rounded-xl font-bold transition-colors shadow-lg"
                >
                  <Phone className="w-5 h-5" />
                  Hubungi via WhatsApp
                </a>
                <button
                  onClick={() => {
                    navigateTo('/#siteplan');
                    setTimeout(() => {
                      const siteplanSection = document.getElementById('siteplan');
                      if (siteplanSection) {
                        siteplanSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }, 100);
                  }}
                  className="flex items-center justify-center gap-2 bg-[#9d7f56] hover:bg-[#8a6d48] text-white px-6 py-3 rounded-xl font-bold transition-colors"
                >
                  <Home className="w-5 h-5" />
                  Lihat Unit Tersedia
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-4">Ada Pertanyaan?</h3>
          <p className="text-gray-400 mb-6">
            Tim kami siap membantu Anda menemukan rumah impian
          </p>
          <a
            href={`tel:${data.project.whatsapp_display}`}
            className="inline-flex items-center gap-2 text-xl font-bold text-[#dfc683] hover:text-[#f5f0e8]"
          >
            <Phone className="w-6 h-6" />
            {data.project.whatsapp_display}
          </a>
        </div>
      </div>
    </div>
  );
}
