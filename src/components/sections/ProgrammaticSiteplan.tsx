/**
 * Programmatic Siteplan Generator - Full Complex Layout
 * Based on actual Bumi Indah Lestari 2 siteplan with roads, blocks A1-A6, and Kios
 */

import { useState, useEffect, useMemo } from 'react';
import { Phone, Home } from 'lucide-react';
import bundledData from '../../../data.json';

export interface SiteplanUnit {
  id: string;
  block: string;
  number: string;
  house_type_id: string;
  house_type_name: string;
  unit_type?: 'DELIMA' | 'KIOS' | string;
  dimensions: string;
  position: string;
  status: 'Available' | 'Booked' | 'Sold';
}

export interface SiteplanHouseType {
  id: string;
  name: string;
  category: string;
  building_area: string;
  land_area: string;
  specs?: string[];
  benefits?: string[];
}

export interface SiteplanProject {
  whatsapp_number: string;
  whatsapp_display?: string;
  name: string;
}

export interface ProgrammaticSiteplanProps {
  units?: SiteplanUnit[];
  houseTypes?: SiteplanHouseType[];
  project?: SiteplanProject;
}

interface BlockConfig {
  id: string;
  label: string;
  x: number;
  y: number;
  lotW: number;
  lotH: number;
  topRow: number[];
  topType: 'DELIMA' | 'KIOS';
  bottomRow: number[];
  bottomType: 'DELIMA' | 'KIOS';
  hideBanner?: boolean;
}

const TYPE_COLORS = {
  DELIMA: '#fdd835', // Kuning untuk Tipe Delima (semua unit rumah)
  KIOS: '#e57373' // Merah untuk Kios
};

const STATUS_COLORS = {
  Available: '#10b981',
  Booked: '#fb8c00',
  Sold: '#475569'
};

const API_FETCH_TIMEOUT_MS = 4000;

function inferUnitType(unit?: {
  unit_type?: string;
  block?: string;
  house_type_id?: string;
  house_type_name?: string;
} | null): 'DELIMA' | 'KIOS' {
  if (!unit) return 'DELIMA';
  if (unit.unit_type === 'KIOS') return 'KIOS';
  if (unit.unit_type === 'DELIMA') return 'DELIMA';
  if (
    unit.block === 'KIOS' ||
    unit.house_type_id?.toLowerCase().includes('kios') ||
    unit.house_type_id?.toLowerCase().includes('edelweiss') ||
    unit.house_type_name?.toLowerCase().includes('kios') ||
    unit.house_type_name?.toLowerCase().includes('edelweiss')
  ) {
    return 'KIOS';
  }
  return 'DELIMA';
}

const SITEPLAN_BLOCKS: BlockConfig[] = [
  {
    id: 'A2',
    label: 'BLOK A2',
    x: 46,
    y: 34,
    lotW: 28.8,
    lotH: 44,
    topRow: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'DELIMA',
    bottomRow: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    bottomType: 'DELIMA'
  },
  {
    id: 'A1',
    label: 'BLOK A1',
    x: 454,
    y: 34,
    lotW: 30,
    lotH: 44,
    topRow: [2, 1],
    topType: 'DELIMA',
    bottomRow: [3, 4],
    bottomType: 'DELIMA'
  },
  {
    id: 'KIOS',
    label: 'KIOS ATAS',
    x: 642,
    y: 44,
    lotW: 19.2,
    lotH: 40,
    topRow: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'KIOS',
    bottomRow: [],
    bottomType: 'KIOS',
    hideBanner: true
  },
  {
    id: 'KIOS',
    label: 'KIOS BAWAH',
    x: 642,
    y: 136,
    lotW: 21,
    lotH: 40,
    topRow: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
    topType: 'KIOS',
    bottomRow: [],
    bottomType: 'KIOS',
    hideBanner: true
  },
  {
    id: 'A3',
    label: 'BLOK A3',
    x: 52,
    y: 144,
    lotW: 28.4,
    lotH: 44,
    topRow: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'DELIMA',
    bottomRow: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    bottomType: 'DELIMA'
  },
  {
    id: 'A4',
    label: 'BLOK A4',
    x: 62,
    y: 254,
    lotW: 29,
    lotH: 44,
    topRow: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'DELIMA',
    bottomRow: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    bottomType: 'DELIMA'
  },
  {
    id: 'A5',
    label: 'BLOK A5',
    x: 46,
    y: 364,
    lotW: 27.5,
    lotH: 44,
    topRow: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'DELIMA',
    bottomRow: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28],
    bottomType: 'DELIMA'
  },
  {
    id: 'A6',
    label: 'BLOK A6',
    x: 62,
    y: 474,
    lotW: 29,
    lotH: 44,
    topRow: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'DELIMA',
    bottomRow: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    bottomType: 'DELIMA'
  }
];

export default function ProgrammaticSiteplan({
  units: propUnits,
  project: propProject,
}: ProgrammaticSiteplanProps = {}) {
  const hasExternalUnits = Array.isArray(propUnits);
  const [standaloneUnits, setStandaloneUnits] = useState<SiteplanUnit[]>(
    () => (bundledData.units as SiteplanUnit[]) || []
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');

  const activeUnits = hasExternalUnits ? propUnits : standaloneUnits;
  const activeProject: SiteplanProject = propProject ?? (bundledData.project as SiteplanProject);

  // If used standalone without props from App, refresh live unit statuses in the background
  // with a strict timeout; initial render is already instantaneous via bundled data.json.
  useEffect(() => {
    if (hasExternalUnits) return;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), API_FETCH_TIMEOUT_MS);

    fetch('/api/units', { cache: 'no-store', signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result && result.success && Array.isArray(result.data) && result.data.length > 0) {
          setStandaloneUnits(result.data as SiteplanUnit[]);
        }
      })
      .catch(() => {
        // Keep bundled fallback data silently when API server is unavailable or timed out.
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [hasExternalUnits]);

  // Calculate statistics once per units change
  const stats = useMemo(() => {
    return activeUnits.reduce(
      (acc, unit) => {
        acc.total++;
        if (unit.status === 'Available') acc.available++;
        else if (unit.status === 'Booked') acc.booked++;
        else if (unit.status === 'Sold') acc.sold++;
        return acc;
      },
      { total: 0, available: 0, booked: 0, sold: 0 }
    );
  }, [activeUnits]);

  // O(1) lookup map so rendering 154+ SVG lots never performs O(N^2) scans
  const unitLookup = useMemo(() => {
    const map = new Map<string, SiteplanUnit>();
    for (const unit of activeUnits) {
      map.set(`${unit.block}|${unit.number}`, unit);
    }
    return map;
  }, [activeUnits]);

  const selectedUnit = useMemo(() => {
    if (!selectedUnitId) return null;
    return activeUnits.find((u) => u.id === selectedUnitId) ?? null;
  }, [activeUnits, selectedUnitId]);

  const selectedUnitType = useMemo(() => inferUnitType(selectedUnit), [selectedUnit]);

  // Get house type details for selected unit
  const selectedHouseType = useMemo(() => {
    if (!selectedUnit) return null;
    const houseTypes = bundledData.house_types as SiteplanHouseType[];
    return houseTypes.find(ht => ht.id === selectedUnit.house_type_id) ?? null;
  }, [selectedUnit]);

  // Handle lot click
  const handleLotClick = (unit: SiteplanUnit | null) => {
    if (unit) {
      setSelectedUnitId(unit.id);
    }
  };

  // Generate WhatsApp link
  const getWhatsAppLink = () => {
    if (!selectedUnit || selectedUnit.status !== 'Available') return '#';
    const cleanPhone = (activeProject.whatsapp_number || '').replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `Halo Admin ${activeProject.name}, saya ingin menanyakan & booking ${selectedUnit.block} No. ${selectedUnit.number} (${selectedUnit.house_type_name}). Mohon informasi syarat & jadwal survei.`
    );
    return `https://wa.me/${cleanPhone}?text=${message}`;
  };

  const displaySelectedNumber = selectedUnit
    ? selectedUnit.number.includes('-')
      ? selectedUnit.number.split('-').slice(1).join('-')
      : selectedUnit.number
    : '';

  return (
    <section id="siteplan" className="py-16 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 max-w-[1360px]">
        
        {/* Header with Stats */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4 shadow-lg">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">{activeProject.name} — Bogor</h1>
                <p className="text-sm text-gray-600">Siteplan Interaktif Kavling Rumah & Kios Komersial</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-gray-600 font-semibold">Total Unit</div>
                <div className="text-lg font-bold text-gray-900">{stats.total}</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-gray-600 font-semibold">Tersedia</div>
                <div className="text-lg font-bold text-green-600">{stats.available}</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-gray-600 font-semibold">Booking</div>
                <div className="text-lg font-bold text-orange-600">{stats.booked}</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-gray-600 font-semibold">Terjual</div>
                <div className="text-lg font-bold text-gray-500">{stats.sold}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls & Legend */}
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filterType === 'ALL'
                  ? 'bg-[#b8956a] text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Semua Tipe ({stats.total})
            </button>
            <button
              onClick={() => setFilterType('DELIMA')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filterType === 'DELIMA'
                  ? 'bg-[#b8956a] text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Tipe Delima
            </button>
            <button
              onClick={() => setFilterType('KIOS')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filterType === 'KIOS'
                  ? 'bg-[#b8956a] text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Tipe Kios
            </button>
          </div>
          
          <div className="flex flex-wrap gap-4 bg-white border border-gray-300 px-4 py-2 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="w-3.5 h-3.5 rounded bg-yellow-400 border border-gray-300"></span>
              Tipe Delima
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="w-3.5 h-3.5 rounded bg-red-400 border border-gray-300"></span>
              Kios
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="w-3.5 h-3.5 rounded bg-orange-500 border border-gray-300"></span>
              Booking
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="w-3.5 h-3.5 rounded bg-gray-600 border border-gray-300"></span>
              Terjual
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5 items-start">
          
          {/* SVG Map */}
          <div className="bg-white rounded-2xl p-4 shadow-2xl">
            <div className="flex justify-between items-center text-slate-600 text-xs font-semibold mb-3 px-1">
              <span>Klik unit kavling untuk melihat detail & booking</span>
              <span>Arah Utara ↑</span>
            </div>
            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 980 650"
                className="w-full min-w-[780px] h-auto"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Base Road Background */}
                <rect x="0" y="0" width="980" height="650" rx="10" fill="#f1f5f9" />
                
                {/* Green Buffer Strips */}
                <path d="M 28 32 L 42 32 L 42 125 L 34 125 Z" fill="#166534" opacity="0.85" />
                <path d="M 38 142 L 48 142 L 48 232 L 41 232 Z" fill="#166534" opacity="0.85" />
                <path d="M 48 252 L 58 252 L 58 342 L 51 342 Z" fill="#166534" opacity="0.85" />
                <path d="M 32 362 L 42 362 L 42 452 L 35 452 Z" fill="#166534" opacity="0.85" />
                <path d="M 48 472 L 58 472 L 58 562 L 51 562 Z" fill="#166534" opacity="0.85" />
                
                {/* Right Side Green Buffer */}
                <rect x="424" y="34" width="8" height="88" fill="#166534" opacity="0.85" />
                <rect x="424" y="144" width="8" height="88" fill="#166534" opacity="0.85" />
                <rect x="412" y="254" width="8" height="88" fill="#166534" opacity="0.85" />
                <rect x="434" y="364" width="8" height="88" fill="#166534" opacity="0.85" />
                <rect x="412" y="474" width="8" height="88" fill="#166534" opacity="0.85" />
                
                {/* Main Highway */}
                <polygon points="895,0 945,0 890,650 840,650" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
                <line x1="920" y1="0" x2="865" y2="650" stroke="#ffffff" strokeWidth="2" strokeDasharray="10,8" />
                <text x="905" y="155" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle" transform="rotate(-85 905,155)">
                  KE JL. RAYA CIAMPEA
                </text>
                <text x="876" y="470" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle" transform="rotate(-85 876,470)">
                  JL. ABDUL FATAH
                </text>
                
                {/* Entrance Boulevard */}
                <rect x="555" y="48" width="68" height="122" rx="6" fill="#e2e8f0" stroke="#cbd5e1" />
                <rect x="562" y="22" width="76" height="22" rx="5" fill="#0f172a" />
                <text x="600" y="36" fontSize="8.5" fontWeight="800" fill="#38bdf8" textAnchor="middle">
                  ONE GATE SYSTEM
                </text>
                
                {/* Garden Medians */}
                <rect x="572" y="75" width="34" height="16" rx="8" fill="#15803d" />
                <rect x="572" y="122" width="34" height="16" rx="8" fill="#15803d" />
                
                {/* Parking & Fasum Area */}
                <rect x="642" y="88" width="210" height="44" rx="4" fill="#ffffff" stroke="#94a3b8" strokeDasharray="4,3" />
                <line x1="642" y1="101" x2="852" y2="101" stroke="#cbd5e1" strokeWidth="1" />
                <line x1="642" y1="119" x2="852" y2="119" stroke="#cbd5e1" strokeWidth="1" />
                <text x="747" y="96" fontSize="7" fontWeight="700" fill="#64748b" textAnchor="middle">
                  AREA PARKIR KIOS
                </text>
                <text x="747" y="112" fontSize="8.5" fontWeight="800" fill="#334155" textAnchor="middle">
                  ROW 10 M / FASUM
                </text>
                <text x="747" y="127" fontSize="7" fontWeight="700" fill="#64748b" textAnchor="middle">
                  AREA PARKIR KIOS
                </text>
                
                {/* Road Labels */}
                <text x="235" y="22" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle">ROW 7 M</text>
                <text x="235" y="134" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle">ROW 6.5 M</text>
                <text x="235" y="244" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle">ROW 6.5 M</text>
                <text x="235" y="354" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle">ROW 6.5 M</text>
                <text x="235" y="464" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle">ROW 6.5 M</text>
                <text x="235" y="574" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="middle">ROW 6.5 M</text>
                
                {/* Compass */}
                <g transform="translate(915, 595)">
                  <circle cx="0" cy="0" r="22" fill="#0f172a" />
                  <polygon points="0,-15 5,3 0,-1 -5,3" fill="#38bdf8" />
                  <polygon points="0,15 5,-3 0,1 -5,-3" fill="#64748b" />
                  <text x="0" y="-26" fontSize="11" fontWeight="800" fill="#0f172a" textAnchor="middle">U</text>
                </g>

                {/* Render All Lots */}
                {SITEPLAN_BLOCKS.map((block) => {
                  const allUnits = [
                    ...block.topRow.map(num => ({ num, type: block.topType, row: 'top' })),
                    ...block.bottomRow.map(num => ({ num, type: block.bottomType, row: 'bottom' }))
                  ];

                  return (
                    <g key={`${block.id}-${block.x}-${block.y}`}>
                      {/* Render lots */}
                      {allUnits.map(({ num, type, row }, index) => {
                        const unitKey = `${block.id}-${num}`;
                        const unit = unitLookup.get(`${block.id}|${unitKey}`) ?? null;
                        
                        // Calculate position
                        const rowIndex = row === 'top' ? index : index - block.topRow.length;
                        const x = block.x + rowIndex * block.lotW;
                        const y = row === 'top' ? block.y : block.y + block.lotH;
                        
                        // Determine color
                        let fill = TYPE_COLORS[type];
                        if (unit?.status === 'Booked') fill = STATUS_COLORS.Booked;
                        if (unit?.status === 'Sold') fill = STATUS_COLORS.Sold;
                        
                        // Apply filter opacity
                        const isFiltered = filterType !== 'ALL' && type !== filterType;
                        const opacity = isFiltered ? 0.15 : 1;
                        const isSelected = Boolean(selectedUnit && unit && selectedUnit.id === unit.id);
                        
                        return (
                          <g
                            key={unitKey}
                            className="cursor-pointer transition-opacity duration-150"
                            style={{ opacity }}
                            onClick={() => unit && handleLotClick(unit)}
                          >
                            <rect
                              x={x}
                              y={y}
                              width={block.lotW}
                              height={block.lotH}
                              fill={fill}
                              stroke={isSelected ? '#2563eb' : '#1e293b'}
                              strokeWidth={isSelected ? 3 : 1.1}
                              className="transition-[filter] duration-150 hover:brightness-90"
                            />
                            <text
                              x={x + block.lotW / 2}
                              y={y + block.lotH / 2}
                              fontSize="9.5"
                              fontWeight="700"
                              fill={unit?.status === 'Sold' ? '#e2e8f0' : '#0f172a'}
                              textAnchor="middle"
                              dominantBaseline="central"
                              pointerEvents="none"
                            >
                              {num}
                            </text>
                          </g>
                        );
                      })}

                      {/* Block Banner */}
                      {!block.hideBanner && block.topRow.length > 0 && (
                        <g>
                          <rect
                            x={block.id === 'A1' 
                              ? block.x  // Khusus A1: mulai dari posisi x blok
                              : block.x + (block.topRow.length * block.lotW) / 2 - 41
                            }
                            y={block.y + block.lotH - 10}
                            width={block.id === 'A1' 
                              ? 60  // Khusus A1: lebar 60px untuk 2 kolom
                              : Math.min(82, block.topRow.length * block.lotW - 8)
                            }
                            height={20}
                            rx={4}
                            fill="rgba(255, 255, 255, 0.92)"
                            stroke="#1e293b"
                            strokeWidth="0.8"
                          />
                          <text
                            x={block.id === 'A1'
                              ? block.x + 30  // Khusus A1: tengah banner (x + width/2)
                              : block.x + (block.topRow.length * block.lotW) / 2
                            }
                            y={block.y + block.lotH}
                            fontSize="10.5"
                            fontWeight="800"
                            fill="#0f172a"
                            textAnchor="middle"
                            dominantBaseline="central"
                            letterSpacing="0.04em"
                          >
                            {block.label}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Detail Sidebar */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 sticky top-4 shadow-lg max-h-[calc(100vh-2rem)] overflow-y-auto">
            {!selectedUnit ? (
              /* Empty State - Belum ada unit yang diklik */
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#f5f0e8] mb-4">
                  <svg className="w-8 h-8 text-[#b8956a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Klik Unit di Peta</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Pilih salah satu kavling di peta untuk memeriksa ketersediaan dan detail unit
                </p>
              </div>
            ) : (
              /* Detail Unit - Setelah unit diklik */
              <>
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide mb-3"
                  style={{
                    background: selectedUnit.status === 'Available'
                      ? 'rgba(16, 185, 129, 0.15)'
                      : selectedUnit.status === 'Booked'
                      ? 'rgba(251, 140, 0, 0.15)'
                      : 'rgba(148, 163, 184, 0.15)',
                    color: selectedUnit.status === 'Available'
                      ? '#059669'
                      : selectedUnit.status === 'Booked'
                      ? '#ea580c'
                      : '#64748b'
                  }}
                >
                  <span className="w-2 h-2 rounded-full bg-current"></span>
                  {selectedUnit.status === 'Available' ? 'Tersedia' :
                   selectedUnit.status === 'Booked' ? 'Dalam Proses Booking' :
                   'Terjual (Sold Out)'}
                </div>

                <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-1">
                  {selectedUnit.block} No. {selectedUnit.number}
                </h2>
                <p className="text-sm text-gray-600 mb-5">
                  Perumahan {activeProject.name}, Ciampea — Bogor
                </p>

                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3 mb-5">
                  <div className="flex justify-between items-center text-sm border-b border-dashed border-gray-300 pb-2">
                    <span className="text-gray-600">Tipe Kavling</span>
                    <span className="font-bold text-gray-900 text-right">
                      {selectedUnit.house_type_name}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-dashed border-gray-300 pb-2">
                    <span className="text-gray-600">Luas Bangunan / Tanah</span>
                    <span className="font-bold text-gray-900 text-right">
                      {selectedUnit.dimensions}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-dashed border-gray-300 pb-2">
                    <span className="text-gray-600">Uang Muka (DP)</span>
                    <span className="font-bold text-gray-900">
                      {selectedUnitType === 'KIOS' ? 'Rp 55.000.000' : 'Rp 1.850.000'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Status Unit</span>
                    <span className="font-bold text-gray-900 text-right">
                      {selectedUnit.position}
                    </span>
                  </div>
                </div>

                {/* Spesifikasi Bangunan */}
                {selectedHouseType && selectedHouseType.specs && (
                  <div className="mb-5">
                    <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4 text-[#b8956a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      Spesifikasi Bangunan
                    </h3>
                    <div className="bg-white border border-gray-200 rounded-lg p-3 space-y-2 max-h-64 overflow-y-auto">
                      {selectedHouseType.specs.map((spec, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs">
                          <span className="text-green-600 mt-0.5">✓</span>
                          <span className="text-gray-700 leading-relaxed">{spec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Keuntungan Pembelian */}
                {selectedHouseType && selectedHouseType.benefits && (
                  <div className="mb-5">
                    <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Keuntungan Pembelian
                    </h3>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 space-y-2">
                      {selectedHouseType.benefits.map((benefit, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs">
                          <span className="text-green-600 font-bold mt-0.5">✓</span>
                          <span className="text-gray-800 leading-relaxed">{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedUnit.status === 'Available' ? (
                  <a
                    href={getWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-bold text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    Booking {selectedUnit.block} No. {displaySelectedNumber} via WhatsApp
                  </a>
                ) : (
                  <button
                    disabled
                    className="w-full py-3 px-4 rounded-xl bg-gray-200 text-gray-500 font-bold text-sm cursor-not-allowed"
                  >
                    {selectedUnit.status === 'Booked' ? 'Unit Sedang Dibooking' : 'Unit Sudah Terjual'}
                  </button>
                )}

                <p className="text-xs text-gray-500 text-center mt-3">
                  Data unit terintegrasi langsung dengan denah aktual {activeProject.name} Bogor.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
