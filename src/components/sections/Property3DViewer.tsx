import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Eye, EyeOff, Home, Layers3, Move3D, Image as ImageIcon, Info } from 'lucide-react';

type Mode = 'exterior' | 'floorplan' | 'interior' | 'brochure';
type Vec3 = [number, number, number];
interface Part { name: string; min: Vec3; max: Vec3; color: string; kind?: 'wall'|'roof'|'glass'|'door'|'floor'|'green'|'fixture'|'trim'; }
interface Props { typeId: string; typeName: string; buildingArea?: string; landArea?: string; }

// Brochure 3D configuration types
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

export const BROCHURE_3D_CONFIGS: Record<"delima" | "edelweiss", BrochureTypeConfig> = {
  delima: {
    key: "delima",
    badge: "New Type Delima • LB.33 | LT.60",
    title: "New Type Delima (6.0 m × 10.0 m)",
    dimensions: "LB.33 | LT.60 (6.0 m × 10.0 m)",
    brochureImage: "/FotoRumah/TipeDelima3D.png",
    accentColor: "emerald",
    rooms: [
      {
        id: "carport",
        name: "Carport",
        size: "3.5 m × 4.0 m",
        description: "Muat 1 mobil dan 1 motor di sisi kiri depan.",
        top: "74%",
        left: "34%",
      },
      {
        id: "taman",
        name: "Taman",
        size: "2.5 m × 4.0 m",
        description: "Area hijau depan kanan dengan list pembatas putih.",
        top: "76%",
        left: "64%",
      },
      {
        id: "rtamu",
        name: "R. Tamu",
        size: "Area Utama Depan",
        description: "Lantai keramik 40x40 dengan akses langsung dari teras depan.",
        top: "44%",
        left: "41%",
      },
      {
        id: "rtidur1",
        name: "R. Tidur 1",
        size: "Kamar Utama",
        description: "Kamar tidur depan-kanan dengan pencahayaan alami.",
        top: "54%",
        left: "61%",
      },
      {
        id: "rtidur2",
        name: "R. Tidur 2",
        size: "Kamar Anak / Kerja",
        description: "Kamar tidur tengah-kanan (panjang 2.1 m).",
        top: "37%",
        left: "64%",
      },
      {
        id: "dapur",
        name: "Dapur (Tertutup)",
        size: "Belakang Kiri",
        description: "Sudah termasuk meja dapur beton + sink & area belakang tertutup.",
        top: "27%",
        left: "46%",
      },
      {
        id: "kmwc",
        name: "KM / WC & Dak Talang",
        size: "Belakang Kanan (1.2 m)",
        description: "Kloset jongkok + kran, keramik 25x25 & 25x40, serta dak talang / toren.",
        top: "23%",
        left: "72%",
      },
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
    brochureImage: "/FotoRumah/TipeKiosEdelweiss3D.png",
    accentColor: "amber",
    rooms: [
      {
        id: "paving",
        name: "Paving / Halaman",
        size: "Area Parkir Depan",
        description: "Akses jalan utama dan area parkir/halaman di depan unit kios.",
        top: "78%",
        left: "37%",
      },
      {
        id: "teras",
        name: "Teras",
        size: "4.0 m × 1.0 m",
        description: "Area transisi depan dengan pintu folding gate krem dan kanopi atap spandek merah.",
        top: "67%",
        left: "45%",
      },
      {
        id: "areakios",
        name: "Area Kios",
        size: "4.0 m × 4.1 m",
        description: "Ruang usaha utama dengan lantai keramik 40x40 dan plafon hollow + gypsum.",
        top: "49%",
        left: "56%",
      },
      {
        id: "kmwc",
        name: "KM / WC",
        size: "1.3 m × 1.9 m",
        description: "Kamar mandi dalam di belakang kiri dengan kloset jongkok, bak air, dan keramik 25x25.",
        top: "27%",
        left: "49%",
      },
      {
        id: "dapur",
        name: "Dapur",
        size: "2.7 m × 1.9 m",
        description: "Area belakang kanan dilengkapi meja dapur beton + sink serta dak talang.",
        top: "33%",
        left: "68%",
      },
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

// Helper to detect active brochure type from props
export function resolveBrochureType(typeId: string, typeName?: string): "delima" | "edelweiss" {
  const raw = `${typeId} ${typeName ?? ""}`.toLowerCase();
  if (/edel|kios/.test(raw)) return "edelweiss";
  return "delima";
}

const palettes = {
  house: { 
    wall: '#f4f2ec',    // Putih krem fasad
    side: '#d4d2c8',    // Abu-abu terang
    accent: '#4a5d4e',  // Hijau gelap aksen
    brown: '#76503e',   // Cokelat pintu/trim
    roof: '#2d3843',    // Atap gelap bertingkat
    glass: '#9fc9d4',   // Kaca biru terang
    floor: '#d9d2c4',   // Lantai keramik
    green: '#6caa4e'    // Taman hijau
  },
  kiosk: { 
    wall: '#eee9df',    // Putih krem kios
    side: '#b9b8b3',    // Abu-abu pilar
    accent: '#66686a',  // Abu gelap partisi
    brown: '#c9c4b9',   // Folding gate krem
    roof: '#b51f27',    // Merah atap spandek
    glass: '#b8d8d9',   // Kaca
    floor: '#dedbd3',   // Keramik
    green: '#9bd52e'    // Aksen hijau limau
  }
};

function makeScene(typeId: string, mode: Mode, roofVisible: boolean): Part[] {
  const kiosk = /edel|kios/i.test(typeId);
  const p = kiosk ? palettes.kiosk : palettes.house;
  const a: Part[] = [];
  const add = (name: string, min: Vec3, max: Vec3, color: string, kind?: Part['kind']) => 
    a.push({ name, min, max, color, kind });

  if (kiosk) {
    // TIPE KIOS EDELWEISS (4.0 m × 7.0 m) - LB.24 / LT.28
    // Paving/halaman depan (area parkir)
    add('Paving halaman', [-2.5, 0, -4.5], [2.5, 0.08, 4.5], '#777b7b', 'floor');
    
    // Teras depan 4.0 m × 1.0 m dengan folding gate
    add('Lantai teras', [-2, 0, 2.55], [2, 0.13, 3.5], p.floor, 'floor');
    
    // Area kios utama 4.0 m × 4.1 m
    add('Lantai area kios', [-2, 0.12, -3.5], [2, 0.22, 2.55], p.floor, 'floor');
    
    // KM/WC belakang kiri 1.3 m × 1.9 m
    add('Lantai KM/WC', [-2, 0.22, -3.5], [-0.7, 0.3, -1.6], '#c8b8aa', 'floor');
    
    // Dapur belakang kanan 2.7 m × 1.9 m
    add('Lantai dapur', [-0.65, 0.22, -3.5], [2, 0.3, -1.6], '#d3ccc0', 'floor');
    
    // Dinding luar
    add('Dinding kiri', [-2, 0.2, -3.5], [-1.82, 3.05, 2.55], p.wall, 'wall');
    add('Dinding kanan', [1.82, 0.2, -3.5], [2, 3.05, 2.55], p.wall, 'wall');
    add('Dinding belakang', [-2, 0.2, -3.5], [2, 3.05, -3.32], p.wall, 'wall');
    
    // Partisi KM/WC
    add('Partisi KM/WC', [-0.72, 0.2, -3.5], [-0.58, 2.4, -1.55], p.accent, 'wall');
    
    // Pintu folding gate krem
    add('Folding gate kiri', [-1.72, 0.2, 2.5], [-0.03, 2.55, 2.63], p.brown, 'door');
    add('Folding gate kanan', [0.03, 0.2, 2.5], [1.72, 2.55, 2.63], p.brown, 'door');
    
    // Pilar abu-abu dengan aksen hijau limau
    add('Pilar kiri', [-2.08, 0.2, 2.45], [-1.78, 3.1, 2.75], p.side, 'wall');
    add('Pilar kanan', [1.78, 0.2, 2.45], [2.08, 3.1, 2.75], p.side, 'wall');
    add('Aksen hijau kiri', [-2, 1.1, 2.66], [-1.8, 1.55, 2.72], p.green, 'trim');
    add('Aksen hijau kanan', [1.8, 1.1, 2.66], [2, 1.55, 2.72], p.green, 'trim');
    
    // Meja dapur beton + sink di belakang kanan
    add('Meja dapur beton', [0.0, 0.85, -3.18], [1.55, 1.15, -2.35], '#b8b4ad', 'fixture');
    add('Sink dapur', [0.55, 1.16, -2.95], [1.15, 1.2, -2.55], '#aebec0', 'fixture');
    
    // Sanitair KM/WC
    add('Kloset jongkok', [-1.55, 0.32, -3.05], [-1.0, 0.52, -2.35], '#eee9df', 'fixture');
    add('Bak air', [-1.75, 0.3, -2.65], [-1.3, 0.75, -2.15], '#d8d4cc', 'fixture');
    
    if (roofVisible && mode === 'exterior') {
      // Dak talang/parapet belakang
      add('Dak parapet belakang', [-2, 3.0, -3.55], [2, 3.35, -2.9], p.brown, 'trim');
      // Atap spandek merah utama
      add('Atap spandek utama', [-2.2, 3.15, -3.65], [2.2, 3.32, 2.8], p.roof, 'roof');
      // Kanopi depan merah
      add('Kanopi atap merah', [-2.35, 2.72, 2.45], [2.35, 2.88, 3.8], p.roof, 'roof');
    }
  } else {
    // NEW TYPE DELIMA (6.0 m × 10.0 m) - LB.33 / LT.60
    // Tanah kavling 6 × 10 m
    add('Tanah kavling', [-3, 0, -5], [3, 0.06, 5], '#82a66a', 'green');
    
    // Carport sisi kiri 3.5 m × 4.0 m
    add('Carport', [-2.9, 0.07, 1.35], [0.55, 0.12, 4.85], '#c6c7c3', 'floor');
    
    // Taman depan kanan 2.5 m × 4.0 m dengan list putih
    add('Taman depan', [0.65, 0.07, 1.2], [2.9, 0.12, 4.85], p.green, 'green');
    add('List taman putih kiri', [0.6, 0.07, 1.15], [0.68, 0.25, 4.9], '#ffffff', 'trim');
    add('List taman putih depan', [0.6, 0.07, 4.82], [2.95, 0.25, 4.9], '#ffffff', 'trim');
    
    // Badan bangunan - lantai keramik 40x40
    add('Lantai rumah', [-2.0, 0.12, -3.35], [2.0, 0.22, 1.25], p.floor, 'floor');
    
    // Dinding luar - kombinasi putih, abu, cokelat sesuai fasad
    add('Dinding kiri', [-2, 0.2, -3.35], [-1.84, 3.15, 1.25], p.wall, 'wall');
    add('Dinding kanan', [1.84, 0.2, -3.35], [2, 3.15, 1.25], p.wall, 'wall');
    add('Dinding belakang', [-2, 0.2, -3.35], [2, 3.15, -3.18], p.wall, 'wall');
    
    // Fasad depan dengan aksen
    add('Dinding depan kiri', [-2, 0.2, 1.1], [-0.85, 3.0, 1.25], p.wall, 'wall');
    add('Aksen fasad kiri atas', [-2, 2.4, 1.26], [-0.85, 3.0, 1.32], p.accent, 'trim');
    add('Dinding depan kanan', [0.85, 0.2, 1.1], [2, 3.0, 1.25], p.wall, 'wall');
    add('Aksen fasad kanan', [0.85, 1.65, 1.26], [2, 2.1, 1.32], p.brown, 'trim');
    
    // R. Tamu area utama depan-tengah
    // R. Tidur 1 depan-kanan
    // R. Tidur 2 tengah-kanan (panjang 2.1 m)
    
    // Partisi ruangan
    add('Partisi kamar tidur 1', [0.95, 0.2, -0.05], [1.08, 2.65, 1.1], p.accent, 'wall');
    add('Partisi kamar tidur 2', [0.95, 0.2, -1.55], [1.08, 2.65, -0.1], p.accent, 'wall');
    add('Partisi ruang tamu-belakang', [-2, 0.2, -1.6], [2, 2.55, -1.47], p.accent, 'wall');
    add('Partisi KM/WC', [0.95, 0.2, -3.2], [1.08, 2.4, -1.65], p.accent, 'wall');
    
    // Pintu utama cokelat
    add('Pintu utama', [-0.65, 0.2, 1.15], [-0.05, 2.2, 1.28], p.brown, 'door');
    
    // Jendela kaca
    add('Jendela depan kanan', [1.25, 1.0, 1.27], [1.65, 2.0, 1.34], p.glass, 'glass');
    add('Jendela samping kiri', [-2.08, 1.1, -0.5], [-2.0, 2.15, 0.35], p.glass, 'glass');
    add('Jendela kamar 1', [1.92, 1.1, 0.25], [2.0, 2.0, 0.85], p.glass, 'glass');
    
    // Dapur tertutup belakang kiri dengan meja beton + sink
    add('Meja dapur beton', [-1.7, 0.85, -3.05], [-0.2, 1.15, -2.4], '#b9b4aa', 'fixture');
    add('Sink dapur', [-1.2, 1.16, -2.95], [-0.6, 1.2, -2.55], '#b0bec0', 'fixture');
    
    // KM/WC belakang kanan dengan sanitair
    add('Kloset jongkok', [1.25, 0.3, -3.05], [1.7, 0.65, -2.5], '#eee9df', 'fixture');
    add('Bak mandi', [1.25, 0.3, -2.3], [1.7, 0.75, -1.75], '#d8d4cc', 'fixture');
    
    if (roofVisible && mode === 'exterior') {
      // Atap pelana/miring bertingkat gelap
      add('Atap utama kiri', [-2.25, 3.0, -3.55], [0.2, 4.2, 0.05], p.roof, 'roof');
      add('Atap utama kanan', [0.1, 3.0, -3.55], [2.25, 4.2, -0.15], p.roof, 'roof');
      // Dak talang dan toren
      add('Dak dapur tertutup', [-0.2, 2.85, -3.55], [2.15, 3.0, -1.5], p.accent, 'roof');
      add('Dak toren', [1.3, 2.85, -2.5], [2.0, 3.35, -1.6], p.brown, 'trim');
    }
  }

  // Filter berdasarkan mode
  if (mode === 'floorplan') 
    return a.filter(x => x.kind === 'floor' || x.kind === 'green' || x.kind === 'fixture' || x.kind === 'wall' || x.kind === 'door');
  if (mode === 'interior') 
    return a.filter(x => x.kind !== 'roof' && x.kind !== 'green' && !x.name.includes('Dinding depan') && !x.name.includes('Folding gate'));
  
  return a;
}

function project([x, y, z]: Vec3, yaw: number, pitch: number, scale: number, cx: number, cy: number): [number, number, number] {
  const xx = x * Math.cos(yaw) - z * Math.sin(yaw);
  const zz = x * Math.sin(yaw) + z * Math.cos(yaw);
  const yy = y * Math.cos(pitch) - zz * Math.sin(pitch);
  const depth = y * Math.sin(pitch) + zz * Math.cos(pitch);
  return [cx + xx * scale, cy - yy * scale, depth];
}

export default function Property3DViewer({ typeId, typeName, buildingArea, landArea }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('exterior');
  const [roof, setRoof] = useState(true);
  const [yaw, setYaw] = useState(-0.62);
  const [pitch, setPitch] = useState(0.48);
  const [zoom, setZoom] = useState(1);
  const [activePin, setActivePin] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  
  const brochureType = resolveBrochureType(typeId, typeName);
  const brochureConfig = BROCHURE_3D_CONFIGS[brochureType];
  const isKiosk = brochureType === 'edelweiss';

  useEffect(() => {
    if (mode === 'brochure') return; // Brochure mode doesn't use canvas
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    
    ctx.clearRect(0, 0, w, h);
    
    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#f4f7f5');
    bg.addColorStop(1, '#e5ebe7');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    
    const parts = makeScene(typeId, mode, roof);
    const unit = isKiosk ? Math.min(w / 11, h / 10) * zoom : Math.min(w / 11, h / 10) * zoom;
    const centerX = w / 2;
    const centerY = h * 0.66;
    
    const faces: { pts: [number, number][]; depth: number; color: string; name: string }[] = [];
    const faceDefs = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    
    const shade = (hex: string, k: number) => {
      const n = parseInt(hex.slice(1), 16);
      const r = Math.min(255, Math.max(0, ((n >> 16) & 255) * k));
      const g = Math.min(255, Math.max(0, ((n >> 8) & 255) * k));
      const b = Math.min(255, Math.max(0, (n & 255) * k));
      return `rgb(${r},${g},${b})`;
    };
    
    for (const part of parts) {
      const [x1, y1, z1] = part.min;
      const [x2, y2, z2] = part.max;
      const v: Vec3[] = [
        [x1, y1, z1], [x2, y1, z1], [x2, y1, z2], [x1, y1, z2],
        [x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2]
      ];
      const pts = v.map(p => project(p, yaw, mode === 'floorplan' ? 1.35 : pitch, unit, centerX, centerY));
      faceDefs.forEach((indices, fi) => {
        const f = indices.map(i => pts[i]);
        const depth = f.reduce((s, p) => s + p[2], 0) / 4;
        faces.push({
          pts: f.map(p => [p[0], p[1]] as [number, number]),
          depth,
          color: shade(part.color, [0.82, 0.72, 0.98, 0.9, 0.78, 0.86][fi]),
          name: part.name
        });
      });
    }
    
    faces.sort((a, b) => a.depth - b.depth);
    
    for (const f of faces) {
      ctx.beginPath();
      ctx.moveTo(f.pts[0][0], f.pts[0][1]);
      for (let i = 1; i < f.pts.length; i++) {
        ctx.lineTo(f.pts[i][0], f.pts[i][1]);
      }
      ctx.closePath();
      ctx.fillStyle = f.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(48,58,55,.32)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    
    // Labels
    if (mode === 'exterior' && roof) {
      ctx.fillStyle = '#24352e';
      ctx.font = '600 12px system-ui';
      ctx.fillText(isKiosk ? 'ATAP SPANDEK MERAH' : 'ATAP GENTENG BETON FLAT', 18, 24);
    }
    
    if (mode === 'floorplan') {
      ctx.fillStyle = '#24352e';
      ctx.font = '600 12px system-ui';
      ctx.fillText('TAMPAK ATAS • DENAH 3D', 18, 24);
      ctx.font = '600 11px system-ui';
      ctx.fillStyle = '#34443d';
      
      if (isKiosk) {
        ctx.fillText('KM/WC', centerX - unit * 1.55, centerY - unit * 2.45);
        ctx.fillText('DAPUR', centerX + unit * 0.65, centerY - unit * 2.45);
        ctx.fillText('AREA KIOS', centerX - unit * 0.35, centerY + unit * 0.05);
        ctx.fillText('TERAS', centerX - unit * 0.25, centerY + unit * 2.8);
      } else {
        ctx.fillText('KAMAR TIDUR 1', centerX + unit * 0.85, centerY + unit * 0.35);
        ctx.fillText('KAMAR TIDUR 2', centerX + unit * 0.85, centerY - unit * 0.65);
        ctx.fillText('RUANG TAMU', centerX - unit * 0.75, centerY + unit * 0.35);
        ctx.fillText('DAPUR', centerX - unit * 0.85, centerY - unit * 2.5);
        ctx.fillText('KM/WC', centerX + unit * 0.95, centerY - unit * 2.5);
        ctx.fillText('CARPORT', centerX - unit * 1.3, centerY + unit * 3.1);
        ctx.fillText('TAMAN', centerX + unit * 1.5, centerY + unit * 3.1);
      }
    }
    
    if (mode === 'interior') {
      ctx.fillStyle = '#24352e';
      ctx.font = '600 12px system-ui';
      ctx.fillText('POTONGAN INTERIOR • ATAP DISEMBUNYIKAN', 18, 24);
    }
  }, [typeId, mode, roof, yaw, pitch, zoom, isKiosk]);

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, active: true };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY, active: true };
    setYaw(v => v + dx * 0.009);
    setPitch(v => Math.max(-0.05, Math.min(1.25, v + dy * 0.006)));
  };

  const reset = () => {
    setYaw(-0.62);
    setPitch(0.48);
    setZoom(1);
  };

  const isEdelweiss = brochureConfig.accentColor === 'amber';

  return (
    <section className="my-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
        <div>
          <p className={isEdelweiss ? 'text-xs font-bold uppercase tracking-[.2em] text-amber-700' : 'text-xs font-bold uppercase tracking-[.2em] text-emerald-700'}>
            Eksplorasi properti
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Visualisasi 3D {typeName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'brochure' 
              ? 'Lihat denah 3D brosur dengan detail ukuran ruang dan spesifikasi.'
              : 'Putar model dengan mouse atau sentuhan untuk melihat berbagai sisi.'}
          </p>
        </div>
        <span className={isEdelweiss ? 'rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800' : 'rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800'}>
          {mode === 'brochure' ? 'Denah brosur' : 'Model interaktif'}
        </span>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 p-3 sm:p-5">
          {mode === 'brochure' ? (
            // Brochure 3D Mode with Room Pins
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <div className="relative">
                <img
                  src={brochureConfig.brochureImage}
                  alt={`Denah 3D ${brochureConfig.title}`}
                  className="w-full h-auto"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const parent = e.currentTarget.parentElement;
                    if (parent) {
                      const fallback = document.createElement('div');
                      fallback.className = 'h-[480px] flex items-center justify-center bg-slate-200 text-slate-600';
                      fallback.textContent = 'Gambar denah 3D brosur belum tersedia';
                      parent.appendChild(fallback);
                    }
                  }}
                />
                
                {/* Room Detail Pins */}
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
                    aria-label={`Detail ${room.name}`}
                  >
                    <Info 
                      size={16} 
                      className={activePin === room.id ? 'text-white' : (isEdelweiss ? 'text-amber-600' : 'text-emerald-600')} 
                    />
                  </button>
                ))}
              </div>
              
              {/* Active Room Detail Tooltip */}
              {activePin && (
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-xl border border-slate-200">
                  {(() => {
                    const room = brochureConfig.rooms.find(r => r.id === activePin);
                    if (!room) return null;
                    return (
                      <>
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
                            aria-label="Tutup detail"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          ) : (
            // 3D Interactive Model Mode
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <canvas
                ref={canvasRef}
                className="block h-[340px] w-full touch-none cursor-grab active:cursor-grabbing sm:h-[480px]"
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={() => { drag.current.active = false; }}
                onPointerCancel={() => { drag.current.active = false; }}
                onWheel={e => setZoom(v => Math.max(0.65, Math.min(1.7, v + (e.deltaY < 0 ? 0.08 : -0.08))))}
                aria-label={`Model 3D ${typeName}, dapat diputar`}
              />
              <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-3 py-2 text-[11px] text-slate-600 shadow">
                Geser untuk memutar • Scroll untuk zoom
              </div>
              <button
                onClick={reset}
                className="absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow hover:bg-white"
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          )}

          {/* Mode Selector */}
          <div className="mt-4 flex flex-wrap gap-2">
            {([
              { id: 'exterior', label: 'Eksterior 360°', icon: <Move3D size={16} /> },
              { id: 'floorplan', label: 'Denah 3D', icon: <Layers3 size={16} /> },
              { id: 'interior', label: 'Interior', icon: <Home size={16} /> },
              { id: 'brochure', label: 'Brosur 3D', icon: <ImageIcon size={16} /> }
            ] as const).map(t => (
              <button
                key={t.id}
                onClick={() => setMode(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  mode === t.id
                    ? (isEdelweiss ? 'bg-amber-800 text-white shadow' : 'bg-emerald-800 text-white shadow')
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="border-t border-slate-100 bg-slate-50 p-5 lg:border-l lg:border-t-0 max-h-[600px] overflow-y-auto">
          {mode === 'brochure' ? (
            // Brochure Mode Sidebar: Specs
            <>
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
                        <div className={isEdelweiss ? 'text-xs text-amber-700 mt-0.5' : 'text-xs text-emerald-700 mt-0.5'}>{room.size}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            // 3D Interactive Mode Sidebar: Controls
            <>
              <h3 className="font-bold text-slate-900">Kontrol tampilan</h3>
              <div className="mt-4 space-y-3">
                {mode !== 'floorplan' && (
                  <button
                    onClick={() => setRoof(v => !v)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-left text-sm font-medium text-slate-700"
                  >
                    <span className="flex items-center gap-2">
                      {roof ? <Eye size={17} /> : <EyeOff size={17} />}
                      {roof ? 'Sembunyikan atap' : 'Tampilkan atap'}
                    </span>
                    <span className="text-xs text-slate-400">{roof ? 'ON' : 'OFF'}</span>
                  </button>
                )}

                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">Zoom</span>
                    <span className="text-slate-500">{Math.round(zoom * 100)}%</span>
                  </div>
                  <input
                    aria-label="Zoom model 3D"
                    type="range"
                    min="0.65"
                    max="1.7"
                    step="0.05"
                    value={zoom}
                    onChange={e => setZoom(Number(e.target.value))}
                    className={isEdelweiss ? 'mt-3 w-full accent-amber-800' : 'mt-3 w-full accent-emerald-800'}
                  />
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Data tipe properti
                </h4>
                <dl className="mt-3 space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Luas bangunan</dt>
                    <dd className="font-semibold text-slate-900">
                      {buildingArea || brochureConfig.dimensions.split('/')[0].trim()}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Luas tanah</dt>
                    <dd className="font-semibold text-slate-900">
                      {landArea || brochureConfig.dimensions.split('/')[1]?.trim() || '-'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Tipe model</dt>
                    <dd className="font-semibold text-slate-900">{isKiosk ? 'Kios' : 'Rumah'}</dd>
                  </div>
                </dl>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-slate-500">
                Visualisasi konseptual berdasarkan brosur dan data tipe yang tersedia. Detail ukuran
                atau konstruksi yang tidak dicantumkan merupakan pendekatan visual, bukan gambar kerja
                teknik.
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
