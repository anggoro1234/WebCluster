import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Eye, EyeOff, Home, Move3D, Image as ImageIcon, Info, DoorOpen, DoorClosed } from 'lucide-react';

type Mode = 'cutaway' | 'exterior' | 'interior' | 'brochure';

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
  const canvasRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('exterior');
  const [activePin, setActivePin] = useState<string | null>(null);

  const brochureType = resolveBrochureType(typeId, typeName);
  const brochureConfig = BROCHURE_3D_CONFIGS[brochureType];
  const isEdelweiss = brochureConfig.accentColor === 'amber';
  const isKiosk = brochureType === 'edelweiss';

  // Load Three.js scene for 3D modes
  useEffect(() => {
    if (mode === 'brochure' || !canvasRef.current || isKiosk) return;

    const container = canvasRef.current;
    
    // Clear previous canvas
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    
    const script = document.createElement('script');
    script.type = 'module';
    
    // Three.js scene with detailed 3D model
    script.textContent = `
      import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
      import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';
      
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(${mode === 'cutaway' ? '0xd5cec6' : '0x87CEEB'});
      
      const width = container.clientWidth || 800;
      const height = container.clientHeight || 600;
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 160);
      
      camera.position.set(${mode === 'cutaway' ? '-4.6, 12.6, 13.8' : mode === 'exterior' ? '8.5, 7.2, 9.5' : '0, 7.2, 6.2'});
      
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);
      
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;
      controls.target.set(0, 1.35, 0);
      controls.minDistance = 3.5;
      controls.maxDistance = 30;
      controls.maxPolarAngle = Math.PI / 2 - 0.05;
      
      // Lighting
      scene.add(new THREE.HemisphereLight(0xfffdf9, 0x8b8175, 0.85));
      const keyLight = new THREE.DirectionalLight(0xfff8ee, 1.35);
      keyLight.position.set(-8.5, 16.5, 10.5);
      keyLight.castShadow = true;
      scene.add(keyLight);
      scene.add(new THREE.DirectionalLight(0xeef4ff, 0.45).position.set(10, 9, -8));
      
      // Shadow ground
      const shadowCatcher = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 40),
        new THREE.ShadowMaterial({ opacity: 0.22 })
      );
      shadowCatcher.rotation.x = -Math.PI / 2;
      shadowCatcher.receiveShadow = true;
      scene.add(shadowCatcher);
      
      // Materials
      const matWhite = new THREE.MeshStandardMaterial({ color: 0xf4f3ef });
      const matGrey = new THREE.MeshStandardMaterial({ color: 0x6c7073 });
      const matBrown = new THREE.MeshStandardMaterial({ color: 0x734930 });
      const matLime = new THREE.MeshStandardMaterial({ color: 0x99cc33 });
      const matRoof = new THREE.MeshStandardMaterial({ color: 0x2b2e33 });
      const matCarRed = new THREE.MeshStandardMaterial({ color: 0xc21520, metalness: 0.46, roughness: 0.24 });
      const matGlass = new THREE.MeshPhysicalMaterial({ color: 0x88ccee, transmission: 0.75, opacity: 0.4 });
      const matBlack = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
      const matChrome = new THREE.MeshStandardMaterial({ color: 0xe0e0e0, metalness: 0.95, roughness: 0.15 });
      
      function box(w, h, d, mat, x, y, z) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      }
      
      function cyl(r, h, mat, x, y, z) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      }
      
      const model = new THREE.Group();
      scene.add(model);
      
      // Building structure
      model.add(box(6, 0.16, 10, matWhite, 0, 0.08, 0)); // Foundation
      model.add(box(0.18, 3.9, 10, matWhite, -2.91, 1.95, 0)); // Wall left
      model.add(box(0.18, 3.9, 10, matWhite, 2.91, 1.95, 0)); // Wall right
      model.add(box(6, 3.9, 0.18, matWhite, 0, 1.95, -4.91)); // Wall back
      
      // Facade
      model.add(box(1.9, 3.9, 0.18, matGrey, -1.87, 1.95, 4.91));
      model.add(box(1.3, 3.9, 0.18, matWhite, -0.17, 1.95, 4.91));
      model.add(box(2.75, 2.25, 0.18, matBrown, 1.48, 2.775, 4.91));
      model.add(box(0.55, 0.68, 0.2, matLime, 0.42, 0.95, 4.92));
      
      // Windows
      const w1 = box(1.2, 1.2, 0.08, matGlass, -1.87, 2.1, 5);
      const w2 = box(1.4, 1, 0.08, matGlass, 1.48, 2.3, 5);
      model.add(w1, w2);
      
      // Roof (2-level)
      const r1 = box(3.2, 0.18, 6.8, matRoof, -1.4, 3.65, 1.4);
      r1.rotation.x = 0.24;
      const r2 = box(3.2, 0.18, 6.8, matRoof, 1.4, 3.65, 1.4);
      r2.rotation.x = -0.24;
      const r3 = box(3.2, 0.18, 4.2, matRoof, -1.4, 4.35, -2.9);
      r3.rotation.x = 0.24;
      const r4 = box(3.2, 0.18, 4.2, matRoof, 1.4, 4.35, -2.9);
      r4.rotation.x = -0.24;
      model.add(r1, r2, r3, r4);
      
      // Red SUV
      const car = new THREE.Group();
      car.add(box(1.62, 0.62, 3.35, matCarRed, 0, 0.52, 0));
      car.add(box(1.42, 0.52, 1.95, matCarRed, 0, 1.05, -0.2));
      car.add(box(1.35, 0.06, 1.75, matCarRed, 0, 1.33, -0.2));
      
      // Wheels
      const tw = cyl(0.28, 0.22, matBlack, 0, 0.28, 0);
      tw.rotation.z = Math.PI / 2;
      const w = [tw.clone(), tw.clone(), tw.clone(), tw.clone()];
      w[0].position.set(-0.7, 0.28, 1.15);
      w[1].position.set(0.7, 0.28, 1.15);
      w[2].position.set(-0.7, 0.28, -1.15);
      w[3].position.set(0.7, 0.28, -1.15);
      car.add(...w);
      
      car.position.set(-1.25, 0, 3);
      model.add(car);
      
      // Black scooter
      const scooter = new THREE.Group();
      scooter.add(box(0.42, 0.55, 1.35, matBlack, 0, 0.5, 0));
      const sw1 = cyl(0.22, 0.08, matBlack, 0, 0.22, 0.65);
      sw1.rotation.z = Math.PI / 2;
      const sw2 = sw1.clone();
      sw2.position.z = -0.5;
      scooter.add(sw1, sw2);
      scooter.position.set(-2.3, 0, 2);
      scooter.rotation.y = -0.3;
      model.add(scooter);
      
      function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      }
      animate();
      
      // Cleanup
      window.three_cleanup = () => {
        renderer.dispose();
        controls.dispose();
        while (container.firstChild) container.removeChild(container.firstChild);
      };
    `;
    
    document.head.appendChild(script);

    return () => {
      if (typeof window.three_cleanup === 'function') {
        window.three_cleanup();
        delete window.three_cleanup;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [mode, isKiosk]);

  return (
    <section className="my-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
        <div>
          <p className={isEdelweiss ? 'text-xs font-bold uppercase tracking-[.2em] text-amber-700' : 'text-xs font-bold uppercase tracking-[.2em] text-emerald-700'}>
            Eksplorasi properti 3D presisi
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Visualisasi 3D {typeName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'brochure' 
              ? 'Lihat denah 3D brosur dengan detail ukuran ruang dan spesifikasi.'
              : 'Putar model dengan mouse atau sentuhan untuk melihat berbagai sisi 360°.'}
          </p>
        </div>
        <span className={isEdelweiss ? 'rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800' : 'rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800'}>
          {mode === 'brochure' ? 'Denah brosur' : mode === 'cutaway' ? 'Cutaway Model' : mode === 'exterior' ? 'Eksterior 360°' : 'Interior 360°'}
        </span>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 p-3 sm:p-5">
          {mode === 'brochure' ? (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <div className="relative">
                <img
                  src={brochureConfig.brochureImage}
                  alt={`Denah 3D ${brochureConfig.title}`}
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
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200" style={{
              background: mode === 'cutaway' ? 'radial-gradient(circle at 50% 42%, #d5cec6 0%, #b7ada1 58%, #9d9286 100%)' : 'linear-gradient(to bottom, #87CEEB 0%, #E0F6FF 100%)'
            }}>
              <div 
                ref={canvasRef}
                className="block h-[340px] w-full touch-none cursor-grab active:cursor-grabbing sm:h-[480px]"
              />
              
              <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-3 py-2 text-[11px] text-slate-600 shadow">
                Klik kiri + geser: Putar 360° • Scroll: Zoom • Klik kanan: Geser
              </div>
            </div>
          )}

          {/* Mode Selector */}
          <div className="mt-4 flex flex-wrap gap-2">
            {([
              { id: 'cutaway', label: 'Cutaway Model', icon: <Move3D size={16} /> },
              { id: 'exterior', label: 'Eksterior 360°', icon: <Move3D size={16} /> },
              { id: 'interior', label: 'Interior 360°', icon: <Home size={16} /> },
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

            {mode === 'brochure' && (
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
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

declare global {
  interface Window {
    three_cleanup?: () => void;
  }
}
