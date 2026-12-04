/**
 * Programmatic Siteplan Generator - Full Complex Layout
 * Based on actual Bumi Indah Lestari 2 siteplan with roads, blocks A1-A6, and Kios
 */

import { useState, useEffect } from 'react';
import { Phone, Home } from 'lucide-react';

interface Unit {
  id: string;
  block: string;
  number: string;
  house_type_id: string;
  house_type_name: string;
  unit_type: 'STRATEGIS' | 'STANDAR' | 'KIOS';
  dimensions: string;
  position: string;
  status: 'Available' | 'Booked' | 'Sold';
}

interface HouseType {
  id: string;
  name: string;
  category: string;
  building_area: string;
  land_area: string;
}

interface SiteplanData {
  units: Unit[];
  house_types: HouseType[];
  project: {
    whatsapp_number: string;
    whatsapp_display: string;
    name: string;
  };
}

interface BlockConfig {
  id: string;
  label: string;
  x: number;
  y: number;
  lotW: number;
  lotH: number;
  topRow: number[];
  topType: 'STRATEGIS' | 'STANDAR' | 'KIOS';
  bottomRow: number[];
  bottomType: 'STRATEGIS' | 'STANDAR' | 'KIOS';
  hideBanner?: boolean;
}

const TYPE_COLORS = {
  STRATEGIS: '#4dd0e1',
  STANDAR: '#fdd835',
  KIOS: '#e57373'
};

const STATUS_COLORS = {
  Available: '#10b981',
  Booked: '#fb8c00',
  Sold: '#475569'
};

const SITEPLAN_BLOCKS: BlockConfig[] = [
  {
    id: 'A2',
    label: 'BLOK A2',
    x: 46,
    y: 34,
    lotW: 28.8,
    lotH: 44,
    topRow: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'STRATEGIS',
    bottomRow: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    bottomType: 'STANDAR'
  },
  {
    id: 'A1',
    label: 'BLOK A1',
    x: 454,
    y: 34,
    lotW: 30,
    lotH: 44,
    topRow: [3, 2, 1],
    topType: 'STRATEGIS',
    bottomRow: [4, 5, 6],
    bottomType: 'STRATEGIS'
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
    topType: 'STANDAR',
    bottomRow: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    bottomType: 'STANDAR'
  },
  {
    id: 'A4',
    label: 'BLOK A4',
    x: 62,
    y: 254,
    lotW: 29,
    lotH: 44,
    topRow: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'STANDAR',
    bottomRow: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    bottomType: 'STANDAR'
  },
  {
    id: 'A5',
    label: 'BLOK A5',
    x: 46,
    y: 364,
    lotW: 27.5,
    lotH: 44,
    topRow: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'STANDAR',
    bottomRow: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28],
    bottomType: 'STANDAR'
  },
  {
    id: 'A6',
    label: 'BLOK A6',
    x: 62,
    y: 474,
    lotW: 29,
    lotH: 44,
    topRow: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    topType: 'STANDAR',
    bottomRow: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    bottomType: 'STANDAR'
  }
];

export default function ProgrammaticSiteplan() {
  const [data, setData] = useState<SiteplanData | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [hoveredUnit, setHoveredUnit] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');

  useEffect(() => {
    // Load data from API
    fetch('/api/units')
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          fetch('/api/house-types')
            .then(res2 => res2.json())
            .then(result2 => {
              fetch('/data.json')
                .then(res3 => res3.json())
                .then(json => {
                  setData({
                    units: result.data || [],
                    house_types: result2.data || [],
                    project: json.project
                  });
                });
            });
        }
      })
      .catch(err => console.error('Failed to load data:', err));
  }, []);

  if (!data) {
    return (
      <section className="py-20 bg-slate-900">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4 text-gray-300">Memuat peta siteplan...</p>
        </div>
      </section>
    );
  }

  // Calculate statistics
  const stats = data.units.reduce((acc, unit) => {
    acc.total++;
    if (unit.status === 'Available') acc.available++;
    else if (unit.status === 'Booked') acc.booked++;
    else if (unit.status === 'Sold') acc.sold++;
    return acc;
  }, { total: 0, available: 0, booked: 0, sold: 0 });

  // Get unit data by block and number
  const getUnitData = (blockId: string, unitNum: number): Unit | null => {
    return data.units.find(u => 
      u.block === blockId && u.number === `${blockId}-${unitNum}`
    ) || null;
  };

  // Handle lot click
  const handleLotClick = (unit: Unit | null) => {
    if (unit) {
      setSelectedUnit(unit);
    }
  };

  // Generate WhatsApp link
  const getWhatsAppLink = () => {
    if (!selectedUnit || selectedUnit.status !== 'Available') return '#';
    const message = encodeURIComponent(
      `Halo Admin ${data.project.name}, saya ingin menanyakan & booking ${selectedUnit.block} No. ${selectedUnit.number} (${selectedUnit.house_type_name}). Mohon informasi syarat & jadwal survei.`
    );
    return `https://wa.me/${data.project.whatsapp_number}?text=${message}`;
  };

  return (
    <section className="py-16 bg-slate-900 min-h-screen">
      <div className="container mx-auto px-4 max-w-[1360px]">
        
        {/* Header with Stats */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 mb-4 shadow-xl">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">{data.project.name} — Bogor</h1>
                <p className="text-sm text-slate-400">Siteplan Interaktif Kavling Rumah & Kios Komersial</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="bg-slate-900 border border-slate-700 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold">Total Unit</div>
                <div className="text-lg font-bold text-white">{stats.total}</div>
              </div>
              <div className="bg-slate-900 border border-slate-700 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold">Tersedia</div>
                <div className="text-lg font-bold text-green-400">{stats.available}</div>
              </div>
              <div className="bg-slate-900 border border-slate-700 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold">Booking</div>
                <div className="text-lg font-bold text-orange-400">{stats.booked}</div>
              </div>
              <div className="bg-slate-900 border border-slate-700 px-4 py-2 rounded-xl min-w-[90px]">
                <div className="text-xs uppercase tracking-wide text-slate-400 font-semibold">Terjual</div>
                <div className="text-lg font-bold text-slate-400">{stats.sold}</div>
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
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
              }`}
            >
              Semua Tipe ({stats.total})
            </button>
            <button
              onClick={() => setFilterType('STRATEGIS')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filterType === 'STRATEGIS'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
              }`}
            >
              Tipe Strategis
            </button>
            <button
              onClick={() => setFilterType('STANDAR')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filterType === 'STANDAR'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
              }`}
            >
              Tipe Standar
            </button>
            <button
              onClick={() => setFilterType('KIOS')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filterType === 'KIOS'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
              }`}
            >
              Tipe Kios
            </button>
          </div>
          
          <div className="flex flex-wrap gap-4 bg-slate-800 border border-slate-700 px-4 py-2 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <span className="w-3.5 h-3.5 rounded bg-cyan-400 border border-slate-900"></span>
              Strategis
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <span className="w-3.5 h-3.5 rounded bg-yellow-400 border border-slate-900"></span>
              Standar
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <span className="w-3.5 h-3.5 rounded bg-red-400 border border-slate-900"></span>
              Kios
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <span className="w-3.5 h-3.5 rounded bg-orange-500 border border-slate-900"></span>
              Booking
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <span className="w-3.5 h-3.5 rounded bg-slate-600 border border-slate-900"></span>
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
                        const unit = getUnitData(block.id, num);
                        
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
                        
                        return (
                          <g
                            key={unitKey}
                            className="cursor-pointer transition-all"
                            style={{ opacity }}
                            onClick={() => unit && handleLotClick(unit)}
                            onMouseEnter={() => setHoveredUnit(unitKey)}
                            onMouseLeave={() => setHoveredUnit(null)}
                          >
                            <rect
                              x={x}
                              y={y}
                              width={block.lotW}
                              height={block.lotH}
                              fill={fill}
                              stroke={selectedUnit?.id === unit?.id ? '#2563eb' : '#1e293b'}
                              strokeWidth={selectedUnit?.id === unit?.id ? 3 : 1.1}
                              className="transition-all"
                              style={{
                                filter: hoveredUnit === unitKey ? 'brightness(0.92)' : 'none'
                              }}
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
                            x={block.x + (block.topRow.length * block.lotW) / 2 - 41}
                            y={block.y + block.lotH - 10}
                            width={Math.min(82, block.topRow.length * block.lotW - 8)}
                            height={20}
                            rx={4}
                            fill="rgba(255, 255, 255, 0.92)"
                            stroke="#1e293b"
                            strokeWidth="0.8"
                          />
                          <text
                            x={block.x + (block.topRow.length * block.lotW) / 2}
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
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 sticky top-4 shadow-xl">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide mb-3"
              style={{
                background: selectedUnit?.status === 'Available'
                  ? 'rgba(16, 185, 129, 0.18)'
                  : selectedUnit?.status === 'Booked'
                  ? 'rgba(251, 140, 0, 0.2)'
                  : 'rgba(148, 163, 184, 0.2)',
                color: selectedUnit?.status === 'Available'
                  ? '#34d399'
                  : selectedUnit?.status === 'Booked'
                  ? '#fb923c'
                  : '#cbd5e1'
              }}
            >
              <span className="w-2 h-2 rounded-full bg-current"></span>
              {selectedUnit ? (
                selectedUnit.status === 'Available' ? 'Tersedia' :
                selectedUnit.status === 'Booked' ? 'Dalam Proses Booking' :
                'Terjual (Sold Out)'
              ) : 'Pilih Kavling'}
            </div>

            <h2 className="text-2xl font-bold text-white tracking-tight mb-1">
              {selectedUnit ? `${selectedUnit.block} No. ${selectedUnit.number}` : 'Klik Unit di Peta'}
            </h2>
            <p className="text-sm text-slate-400 mb-5">
              {selectedUnit ? `Perumahan ${data.project.name}, Ciampea — Bogor` : 'Pilih salah satu kavling di peta untuk memeriksa ketersediaan'}
            </p>

            <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-3 mb-5">
              <div className="flex justify-between items-center text-sm border-b border-dashed border-slate-700 pb-2">
                <span className="text-slate-400">Tipe Kavling</span>
                <span className="font-bold text-slate-100 text-right">
                  {selectedUnit?.house_type_name || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-dashed border-slate-700 pb-2">
                <span className="text-slate-400">Luas Bangunan / Tanah</span>
                <span className="font-bold text-slate-100 text-right">
                  {selectedUnit?.dimensions || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-dashed border-slate-700 pb-2">
                <span className="text-slate-400">Booking Fee</span>
                <span className="font-bold text-slate-100">Rp 1.850.000</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-dashed border-slate-700 pb-2">
                <span className="text-slate-400">Uang Muka (DP)</span>
                <span className="font-bold text-slate-100">Rp 0 (All-In)</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Status Unit</span>
                <span
                  className="font-bold text-right"
                  style={{
                    color: selectedUnit?.status === 'Available'
                      ? '#34d399'
                      : selectedUnit?.status === 'Booked'
                      ? '#fb923c'
                      : '#94a3b8'
                  }}
                >
                  {selectedUnit ? (
                    selectedUnit.status === 'Available' ? 'Siap Booking' :
                    selectedUnit.status === 'Booked' ? 'Sudah Dipesan (BI Checking)' :
                    'Tidak Tersedia'
                  ) : '-'}
                </span>
              </div>
            </div>

            {selectedUnit && selectedUnit.status === 'Available' ? (
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-bold text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                <Phone className="w-4 h-4" />
                Booking {selectedUnit.block} No. {selectedUnit.number.split('-')[1]} via WhatsApp
              </a>
            ) : (
              <button
                disabled
                className="w-full py-3 px-4 rounded-xl bg-slate-700 text-slate-400 font-bold text-sm cursor-not-allowed"
              >
                {selectedUnit ? (
                  selectedUnit.status === 'Booked' ? 'Unit Sedang Dibooking' : 'Unit Sudah Terjual'
                ) : 'Pilih Kavling Terlebih Dahulu'}
              </button>
            )}

            <p className="text-xs text-slate-400 text-center mt-3">
              Data unit terintegrasi langsung dengan denah aktual {data.project.name} Bogor.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
