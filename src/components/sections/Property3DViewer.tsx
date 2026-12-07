import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface Props {
  typeId: string;
  typeName: string;
  buildingArea?: string;
  landArea?: string;
}

// Brochure 3D configuration
export interface RoomDetail {
  id: string;
  name: string;
  size: string;
  description: string;
  top: string;
  left: string;
}

export interface BrochureTypeConfig {
  key: "delima" | "edelweiss";
  badge: string;
  title: string;
  dimensions: string;
  brochureImage: string;
  accentColor: "emerald" | "amber";
  rooms: RoomDetail[];
  specs: { label: string; value: string }[];
}

const BROCHURE_3D_CONFIGS: Record<"delima" | "edelweiss", BrochureTypeConfig> = {
  delima: {
    key: "delima",
    badge: "New Type Delima • LB.33 | LT.60",
    title: "New Type Delima (6.0 m × 10.0 m)",
    dimensions: "LB.33 | LT.60 (6.0 m × 10.0 m)",
    brochureImage: "/FotoRumah/TipeDelima3D.jpeg",
    accentColor: "emerald",
    rooms: [
      { id: "carport", name: "Carport", size: "3.5 m × 4.0 m", description: "Muat 1 mobil dan 1 motor di sisi kiri depan.", top: "74%", left: "34%" },
      { id: "taman", name: "Taman", size: "2.5 m × 4.0 m", description: "Area hijau depan kanan dengan list pembatas putih.", top: "76%", left: "64%" },
      { id: "rtamu", name: "R. Tamu", size: "Area Utama Depan", description: "Lantai keramik 40x40 dengan akses langsung dari teras depan.", top: "44%", left: "41%" },
      { id: "rtidur1", name: "R. Tidur 1", size: "Kamar Utama", description: "Kamar tidur depan-kanan dengan pencahayaan alami.", top: "54%", left: "61%" },
      { id: "rtidur2", name: "R. Tidur 2", size: "Kamar Anak / Kerja", description: "Kamar tidur tengah-kanan (panjang 2.1 m).", top: "37%", left: "64%" },
      { id: "dapur", name: "Dapur (Tertutup)", size: "Belakang Kiri", description: "Sudah termasuk meja dapur beton + sink & area belakang tertutup.", top: "27%", left: "46%" },
      { id: "kmwc", name: "KM / WC & Dak Talang", size: "Belakang Kanan (1.2 m)", description: "Kloset jongkok + kran, keramik 25x25 & 25x40, serta dak talang / toren.", top: "23%", left: "72%" },
    ],
    specs: [
      { label: "Luas Bangunan / Tanah", value: "LB.33 / LT.60 (6.0 m × 10.0 m)" },
      { label: "Struktur & Dinding", value: "Cakar ayam, beton bertulang, hebel/setara" },
      { label: "Lantai", value: "Keramik 40×40 (utama), 25×25 & 25×40 (KM/WC)" },
      { label: "Atap & Utilitas", value: "Baja ringan SNI, genteng beton flat, dak talang, PLN 1300W, sumur pantek" },
    ],
  },
  edelweiss: {
    key: "edelweiss",
    badge: "Tipe Kios Edelweiss • LB.24 | LT.28",
    title: "Tipe Kios Edelweiss (4.0 m × 7.0 m)",
    dimensions: "LB.24 | LT.28 (4.0 m × 7.0 m)",
    brochureImage: "/FotoRumah/TipeKiosEdelweiss3D.jpeg",
    accentColor: "amber",
    rooms: [
      { id: "paving", name: "Paving / Halaman", size: "Area Parkir Depan", description: "Akses jalan utama dan area parkir/halaman di depan unit kios.", top: "78%", left: "37%" },
      { id: "teras", name: "Teras", size: "4.0 m × 1.0 m", description: "Area transisi depan dengan pintu folding gate krem dan kanopi atap spandek merah.", top: "67%", left: "45%" },
      { id: "areakios", name: "Area Kios", size: "4.0 m × 4.1 m", description: "Ruang usaha utama dengan lantai keramik 40x40 dan plafon hollow + gypsum.", top: "49%", left: "56%" },
      { id: "kmwc", name: "KM / WC", size: "1.3 m × 1.9 m", description: "Kamar mandi dalam di belakang kiri dengan kloset jongkok, bak air, dan keramik 25x25.", top: "27%", left: "49%" },
      { id: "dapur", name: "Dapur", size: "2.7 m × 1.9 m", description: "Area belakang kanan dilengkapi meja dapur beton + sink serta dak talang.", top: "33%", left: "68%" },
    ],
    specs: [
      { label: "Luas Bangunan / Tanah", value: "LB.24 / LT.28 (4.0 m × 7.0 m)" },
      { label: "Struktur & Dinding", value: "Cakar ayam, beton bertulang, hebel/setara" },
      { label: "Pintu Utama", value: "Folding gate + kanopi atap spandek merah" },
      { label: "Lantai", value: "Area kios keramik 40×40, KM/WC keramik 25×25" },
      { label: "Atap & Utilitas", value: "Baja ringan SNI, atap spandek + dak talang, PLN 1300W, sumur pantek & pompa" },
    ],
  },
};

function resolveBrochureType(typeId: string, typeName?: string): "delima" | "edelweiss" {
  const raw = `${typeId} ${typeName ?? ""}`.toLowerCase();
  if (/edel|kios/.test(raw)) return "edelweiss";
  return "delima";
}

export default function Property3DViewer({ typeId, typeName, buildingArea, landArea }: Props) {
  const [activePin, setActivePin] = useState<string | null>(null);

  const brochureType = resolveBrochureType(typeId, typeName);
  const brochureConfig = BROCHURE_3D_CONFIGS[brochureType];
  const isEdelweiss = brochureConfig.accentColor === 'amber';

  return (
    <section className="my-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
        <div>
          <p className={isEdelweiss ? 'text-xs font-bold uppercase tracking-[.2em] text-amber-700' : 'text-xs font-bold uppercase tracking-[.2em] text-emerald-700'}>
            Denah & Spesifikasi
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Tampilan Rumah {typeName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Lihat denah lengkap dengan detail ukuran ruang dan spesifikasi bangunan.
          </p>
        </div>
        <span className={isEdelweiss ? 'rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800' : 'rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800'}>
          Denah Lengkap
        </span>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 p-3 sm:p-5">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <div className="relative">
              <img
                src={brochureConfig.brochureImage}
                alt={`Denah ${brochureConfig.title}`}
                className="w-full h-auto"
              />
              
              {brochureConfig.rooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => setActivePin(activePin === room.id ? null : room.id)}
                  className={`absolute w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                    activePin === room.id
                      ? (isEdelweiss ? 'bg-amber-600 border-white shadow-lg scale-110' : 'bg-emerald-600 border-white shadow-lg scale-110')
                      : (isEdelweiss ? 'bg-white border-amber-600 hover:scale-105 shadow-md' : 'bg-white border-emerald-600 hover:scale-105 shadow-md')
                  }`}
                  style={{ top: room.top, left: room.left, transform: 'translate(-50%, -50%)' }}
                >
                  <Info 
                    size={16} 
                    className={activePin === room.id ? 'text-white' : (isEdelweiss ? 'text-amber-600' : 'text-emerald-600')} 
                  />
                </button>
              ))}
            </div>
            
            {activePin && (() => {
              const room = brochureConfig.rooms.find(r => r.id === activePin);
              if (!room) return null;
              return (
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-xl border border-slate-200">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900">{room.name}</h4>
                      <p className={isEdelweiss ? 'text-sm font-semibold text-amber-700 mt-0.5' : 'text-sm font-semibold text-emerald-700 mt-0.5'}>
                        {room.size}
                      </p>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {room.description}
                      </p>
                    </div>
                    <button
                      onClick={() => setActivePin(null)}
                      className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="border-t border-slate-100 bg-slate-50 p-5 lg:border-l lg:border-t-0 max-h-[600px] overflow-y-auto">
          <h3 className="font-bold text-slate-900 mb-1">{brochureConfig.title}</h3>
          <p className={isEdelweiss ? 'text-xs font-semibold text-amber-700 mb-4' : 'text-xs font-semibold text-emerald-700 mb-4'}>
            {brochureConfig.badge}
          </p>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">Spesifikasi Bangunan</h4>
              <dl className="space-y-2.5 text-sm">
                {brochureConfig.specs.map((spec, idx) => (
                  <div key={idx} className="border-b border-slate-200 pb-2">
                    <dt className="text-slate-600 text-xs font-medium mb-0.5">{spec.label}</dt>
                    <dd className="text-slate-900 font-semibold text-xs leading-relaxed">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <h4 className="text-sm font-bold text-slate-900 mb-3">Daftar Ruangan</h4>
              <div className="space-y-2">
                {brochureConfig.rooms.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => setActivePin(activePin === room.id ? null : room.id)}
                    className={`w-full text-left rounded-lg p-2.5 text-xs transition-colors ${
                      activePin === room.id
                        ? (isEdelweiss ? 'bg-amber-100 border border-amber-300' : 'bg-emerald-100 border border-emerald-300')
                        : 'bg-white border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-semibold text-slate-900">{room.name}</div>
                    <div className={isEdelweiss ? 'text-amber-700 font-medium' : 'text-emerald-700 font-medium'}>{room.size}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
