/**
 * Preview Server Runtime (Node.js / Express fallback when PHP binary is unavailable).
 * Serves the exact same style.css, script.js, data.json, and uploaded assets as index.php & admin.php
 * so the live preview matches the native PHP deployment 1:1.
 */

import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { logActivity, getRecentActivities } from './activity-logger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.resolve(__dirname, 'data.json');
const AUTH_FILE = path.resolve(__dirname, '.admin_auth.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const PUBLIC_ASSETS_DIR = path.resolve(__dirname, 'assets');
const ASSETS_DIR = path.resolve(__dirname, 'src', 'assets');
const SESSION_COOKIE_NAME = 'bil2_admin_sid';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface AdminSession {
  csrfToken: string;
  isSuperAdmin: boolean;
  username: string;
  createdAt: number;
}

const sessionStore = new Map<string, AdminSession>();

interface PropertyData {
  project: Record<string, string>;
  pricing: {
    booking_fee: number;
    dp_amount: number;
    quality_upgrade_fee: number;
    quality_upgrade_note: string;
    quality_upgrade_items: string[];
    installment_max_months: number;
    default_installment_months: number;
    subsidi_ceiling_price: number;
    kpr_interest_rate: number;
    free_kpr_bank: boolean;
    free_notary: boolean;
  };
  benefits: Array<{ title: string; detail: string }>;
  buyer_journey: Array<{ step: string; title: string; description: string }>;
  proximity: Array<{ time: string; place: string; detail: string }>;
  house_types: Array<{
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
    before_image_url: string;
    after_image_url: string;
    before_caption: string;
    after_caption: string;
    specs: string[];
    benefits: string[];
  }>;
  units: Array<{
    id: string;
    block: string;
    number: string;
    house_type_id: string;
    house_type_name: string;
    unit_type?: string;
    dimensions: string;
    position: string;
    status: 'Available' | 'Booked' | 'Sold';
  }>;
  videos?: Array<{
    id: string;
    category: 'tour' | 'akses' | 'promo';
    categoryLabel: string;
    metaLabel: string;
    duration: string;
    title: string;
    description: string;
    video_url: string;
    fallbackImage: string;
    modalTitle: string;
    modalDesc: string;
    modalSpecs: string[];
    createdAt?: string;
  }>;
  articles?: Array<{
    id: string;
    category: string;
    title: string;
    excerpt: string;
    content: string;
    date: string;
    readTime: string;
    location: string;
    author: string;
    image_url: string;
    gallery_images: string[];
    highlights: string[];
    featured: boolean;
    createdAt?: string;
  }>;
}

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  return 'Rp ' + safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function safeAssetUrl(url: string): string {
  const trimmed = String(url || '').trim();
  if (/^(https?:\/\/|\/|uploads\/|src\/assets\/)/i.test(trimmed)) {
    return trimmed;
  }
  // Admin photos uploaded as base64 (png/jpg/webp/gif only; never svg) are safe to render inline.
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function loadPropertyData(): PropertyData {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw) as PropertyData;
}

function savePropertyData(data: PropertyData): void {
  const tmpFile = DATA_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

// CORS headers for API requests
function setCorsHeaders(res: Response): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function signSessionId(sid: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(sid).digest('hex');
  return `${sid}.${sig}`;
}

function verifySignedSessionId(rawCookie: string | undefined): string | null {
  if (!rawCookie) return null;
  const parts = rawCookie.split('.');
  if (parts.length !== 2) return null;
  const [sid, sig] = parts;
  if (!sid || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(sid).digest('hex');
  const sigBuf = Buffer.from(sig, 'utf-8');
  const expBuf = Buffer.from(expected, 'utf-8');
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return sid;
}

function parseCookies(header: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function setSessionCookie(req: Request, res: Response, sid: string): void {
  const signed = signSessionId(sid);
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http');
  const isHttps = proto === 'https';
  const cookieAttrs = isHttps
    ? `${SESSION_COOKIE_NAME}=${encodeURIComponent(signed)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned`
    : `${SESSION_COOKIE_NAME}=${encodeURIComponent(signed)}; Path=/; HttpOnly; SameSite=Lax`;
  res.setHeader('Set-Cookie', cookieAttrs);
}

function getOrCreateSession(req: Request, res: Response): { sid: string; session: AdminSession } {
  const cookies = parseCookies(req.headers.cookie);
  const existingSid = verifySignedSessionId(cookies[SESSION_COOKIE_NAME]);
  if (existingSid && sessionStore.has(existingSid)) {
    return { sid: existingSid, session: sessionStore.get(existingSid)! };
  }
  const sid = crypto.randomBytes(24).toString('hex');
  const session: AdminSession = {
    csrfToken: crypto.randomBytes(32).toString('hex'),
    isSuperAdmin: false,
    username: '',
    createdAt: Date.now(),
  };
  sessionStore.set(sid, session);
  setSessionCookie(req, res, sid);
  return { sid, session };
}

function rotateSession(req: Request, res: Response, oldSid: string, username: string): AdminSession {
  sessionStore.delete(oldSid);
  const newSid = crypto.randomBytes(24).toString('hex');
  const session: AdminSession = {
    csrfToken: crypto.randomBytes(32).toString('hex'),
    isSuperAdmin: true,
    username,
    createdAt: Date.now(),
  };
  sessionStore.set(newSid, session);
  setSessionCookie(req, res, newSid);
  return session;
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPasswordScrypt(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hashHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

interface AuthConfigState {
  envUser: string;
  envPass: string;
  savedAuth: { username: string; password_hash: string } | null;
  needsFirstRunSetup: boolean;
}

function getAuthState(): AuthConfigState {
  const envUser = (process.env.ADMIN_USERNAME || 'admin').trim();
  const envPass = process.env.ADMIN_PASSWORD || '';
  let savedAuth: { username: string; password_hash: string } | null = null;
  if (!envPass && fs.existsSync(AUTH_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
      if (parsed && typeof parsed.username === 'string' && typeof parsed.password_hash === 'string') {
        savedAuth = parsed;
      }
    } catch {
      savedAuth = null;
    }
  }
  return {
    envUser,
    envPass,
    savedAuth,
    needsFirstRunSetup: !envPass && savedAuth === null,
  };
}

function verifyOriginMatchesHost(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

interface ParsedMultipart {
  fields: Record<string, string>;
  files: Record<string, { filename: string; contentType: string; data: Buffer }>;
}

/**
 * Lightweight zero-dependency multipart/form-data parser with 4MB cap.
 */
function parseRequestBody(req: Request): Promise<ParsedMultipart> {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers['content-type'] || '');
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const MAX_BODY = 6 * 1024 * 1024;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY) {
        reject(new Error('Ukuran unggahan melebihi batas maksimal 6 MB.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', reject);
    req.on('end', () => {
      const bodyBuf = Buffer.concat(chunks);
      if (contentType.startsWith('application/x-www-form-urlencoded')) {
        const params = new URLSearchParams(bodyBuf.toString('utf-8'));
        const fields: Record<string, string> = {};
        for (const [k, v] of params.entries()) {
          fields[k] = v;
        }
        resolve({ fields, files: {} });
        return;
      }

      if (contentType.startsWith('multipart/form-data')) {
        const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
        if (!boundaryMatch) {
          resolve({ fields: {}, files: {} });
          return;
        }
        const boundary = '--' + (boundaryMatch[1] || boundaryMatch[2]).trim();
        const boundaryBuf = Buffer.from(boundary);
        const fields: Record<string, string> = {};
        const files: Record<string, { filename: string; contentType: string; data: Buffer }> = {};

        let pos = bodyBuf.indexOf(boundaryBuf);
        while (pos !== -1) {
          pos += boundaryBuf.length;
          if (bodyBuf.slice(pos, pos + 2).toString('utf-8') === '--') break;
          if (bodyBuf.slice(pos, pos + 2).toString('utf-8') === '\r\n') pos += 2;
          const nextPos = bodyBuf.indexOf(boundaryBuf, pos);
          if (nextPos === -1) break;
          const partBuf = bodyBuf.slice(pos, nextPos - 2); // trim trailing \r\n
          const headerEnd = partBuf.indexOf(Buffer.from('\r\n\r\n'));
          if (headerEnd !== -1) {
            const headerStr = partBuf.slice(0, headerEnd).toString('utf-8');
            const contentBuf = partBuf.slice(headerEnd + 4);
            const nameMatch = headerStr.match(/name="([^"]+)"/i);
            const fileMatch = headerStr.match(/filename="([^"]*)"/i);
            const ctMatch = headerStr.match(/Content-Type:\s*([^\r\n]+)/i);
            if (nameMatch) {
              const fieldName = nameMatch[1];
              if (fileMatch) {
                if (fileMatch[1] && contentBuf.length > 0) {
                  files[fieldName] = {
                    filename: fileMatch[1],
                    contentType: ctMatch ? ctMatch[1].trim() : 'application/octet-stream',
                    data: contentBuf,
                  };
                }
              } else {
                fields[fieldName] = contentBuf.toString('utf-8');
              }
            }
          }
          pos = nextPos;
        }
        resolve({ fields, files });
        return;
      }

      resolve({ fields: {}, files: {} });
    });
  });
}

function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  // JPEG magic: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // PNG magic: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  // WebP magic: RIFF....WEBP
  if (
    buf.slice(0, 4).toString('ascii') === 'RIFF' &&
    buf.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function saveUploadedImage(file: { filename: string; data: Buffer } | undefined): string | null {
  if (!file || file.data.length === 0) return null;
  if (file.data.length > 3 * 1024 * 1024) {
    throw new Error('Ukuran gambar maksimal 3 MB.');
  }
  const ext = detectImageExtension(file.data);
  if (!ext) {
    throw new Error('Format gambar harus JPG, PNG, atau WebP yang valid.');
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const safeName = `prop_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const destPath = path.resolve(UPLOADS_DIR, safeName);
  if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Jalur berkas unggahan tidak diizinkan.');
  }
  fs.writeFileSync(destPath, file.data);
  return `uploads/${safeName}`;
}

function renderPublicHtml(data: PropertyData): string {
  const { project, pricing, benefits, buyer_journey: journey, proximity, house_types: houseTypes, units } = data;
  const bookingFee = Number(pricing.booking_fee || 1850000);
  const dpAmount = Number(pricing.dp_amount || 0);
  const upgradeFee = Number(pricing.quality_upgrade_fee || 15000000);
  const totalAllIn = bookingFee + dpAmount + upgradeFee;
  const maxMonths = Math.max(1, Number(pricing.installment_max_months || 6));
  const defaultMonths = Math.min(maxMonths, Math.max(1, Number(pricing.default_installment_months || 4)));

  let availableCount = 0;
  let bookedCount = 0;
  let soldCount = 0;
  const blocks: string[] = [];
  for (const u of units) {
    if (u.status === 'Available') availableCount++;
    else if (u.status === 'Booked') bookedCount++;
    else soldCount++;
    if (u.block && !blocks.includes(u.block)) blocks.push(u.block);
  }

  const primaryHouse = houseTypes[0] || null;
  const waClean = String(project.whatsapp_number || '6281288994422').replace(/[^0-9]/g, '');
  const defaultWaUrl = `https://wa.me/${waClean}?text=${encodeURIComponent(
    `Halo ${project.sales_name}, saya tertarik dengan ${project.name}. Mohon informasi ketersediaan unit dan proses BI Checking.`
  )}`;
  const mapsQueryEnc = encodeURIComponent(project.maps_query || project.location || '');

  const safeClientJson = JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/'/g, '\\u0027');

  const benefitsHtml = benefits
    .map(
      (item, index) => `
      <article class="bento-card ${index === 0 || index === 3 ? 'bento-wide' : ''} reveal-on-scroll">
        <span class="bento-index tabular-nums">0${index + 1}</span>
        <h3 class="bento-title">${escapeHtml(item.title)}</h3>
        <p class="bento-detail">${escapeHtml(item.detail)}</p>
      </article>`
    )
    .join('');

  const journeyHtml = journey
    .map(
      (step) => `
      <li class="journey-step">
        <span class="journey-number tabular-nums">${escapeHtml(step.step)}.</span>
        <h3 class="journey-title">${escapeHtml(step.title)}</h3>
        <p class="journey-desc">${escapeHtml(step.description)}</p>
      </li>`
    )
    .join('');

  const houseTabsHtml = houseTypes
    .map(
      (ht, idx) => `
      <button type="button" role="tab" class="seg-btn ${idx === 0 ? 'is-active' : ''}" aria-selected="${idx === 0 ? 'true' : 'false'}" data-house-id="${escapeHtml(ht.id)}">
        ${escapeHtml(ht.name)}
      </button>`
    )
    .join('');

  const blockTabsHtml = blocks
    .map(
      (blk) =>
        `<button type="button" role="tab" class="seg-btn" aria-selected="false" data-block-filter="${escapeHtml(blk)}">${escapeHtml(blk)}</button>`
    )
    .join('');

  const upgradeItemsHtml = (pricing.quality_upgrade_items || [])
    .map((item) => `<li><span class="check-mark" aria-hidden="true">âœ“</span><span>${escapeHtml(item)}</span></li>`)
    .join('');

  const proximityHtml = proximity
    .map(
      (prox) => `
      <article class="proximity-item">
        <strong class="proximity-time tabular-nums">${escapeHtml(prox.time)}</strong>
        <div>
          <h3 class="proximity-place">${escapeHtml(prox.place)}</h3>
          <p class="proximity-detail">${escapeHtml(prox.detail)}</p>
        </div>
      </article>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(project.name)} | ${escapeHtml(project.tagline)}</title>
  <meta name="description" content="${escapeHtml(project.hero_subtitle)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
  <script>document.documentElement.classList.add('js-ready');</script>
</head>
<body class="public-body" data-page="public">
  <a class="skip-link" href="#main-content">Langsung ke konten utama</a>

  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a href="#beranda" class="brand-wordmark">${escapeHtml(project.short_name)}</a>

      <nav class="primary-nav" aria-label="Navigasi utama">
        <a href="#ringkasan" class="nav-link">Ringkasan</a>
        <a href="#tipe-rumah" class="nav-link">Tipe Rumah</a>
        <a href="#siteplan" class="nav-link">Siteplan</a>
        <a href="#simulasi" class="nav-link">Simulasi Biaya</a>
        <a href="#cek-kpr" class="nav-link">Cek KPR</a>
        <a href="#lokasi" class="nav-link">Lokasi</a>
      </nav>

      <div class="header-action">
        <a href="${escapeHtml(defaultWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" id="header-wa-btn">
          Hubungi Marketing
        </a>
        <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav" aria-label="Buka menu navigasi">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <nav class="mobile-nav" id="mobile-nav" aria-label="Navigasi seluler" hidden>
      <div class="container mobile-nav-inner">
        <a href="#ringkasan" class="mobile-nav-link">Ringkasan</a>
        <a href="#tipe-rumah" class="mobile-nav-link">Tipe Rumah</a>
        <a href="#siteplan" class="mobile-nav-link">Siteplan &amp; Unit</a>
        <a href="#simulasi" class="mobile-nav-link">Simulasi Biaya</a>
        <a href="#cek-kpr" class="mobile-nav-link">Cek Kelayakan KPR</a>
        <a href="#lokasi" class="mobile-nav-link">Lokasi 10 Menit IPB</a>
        <a href="${escapeHtml(defaultWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Hubungi Marketing via WhatsApp</a>
      </div>
    </nav>
  </header>

  <main id="main-content">
    <section class="hero-video-section" id="beranda" aria-label="Beranda PANGESTU PROPERTI">
      <div class="hero-video-media" aria-hidden="true">
        <img
          src="${escapeHtml(safeAssetUrl(project.hero_image))}"
          alt=""
          decoding="async"
          class="hero-bg-fallback-img"
        >
        <video
          class="hero-bg-video"
          id="hero-bg-video"
          autoplay
          loop
          muted
          playsinline
          preload="metadata"
          poster="${escapeHtml(safeAssetUrl(project.hero_image))}"
        >
          <source src="/src/assets/Video/Looping.mp4" type="video/mp4">
        </video>
        <div class="hero-video-overlay"></div>
      </div>

      <canvas class="hero-brick-canvas" id="hero-brick-canvas" aria-hidden="true"></canvas>

      <div class="hero-centerpiece">
        <div
          class="hero-brick-stage"
          id="hero-brick-stage"
          role="button"
          tabindex="0"
          aria-label="PANGESTU PROPERTI (tekan tahan dan geser untuk menarik blok bata)"
        >
          <h1 class="hero-brand-title" id="hero-brand-title">PANGESTU PROPERTI</h1>
        </div>
        <p class="hero-brand-kicker">PERUMAHAN SUBSIDI Â· BOGOR</p>
        <p class="hero-brand-tagline">Rumah siap huni minim renovasi, dapur sudah tertutup, DP Rp 0 Â· 10 menit ke Kampus IPB.</p>
      </div>

      <div class="hero-hud-meta" aria-hidden="true">CIAMPEA, BOGOR Â· 10 MENIT KE IPB</div>

      <a
        href="#ringkasan"
        class="hero-scroll-indicator"
        id="hero-scroll-indicator"
        aria-label="Gulir ke bawah ke informasi ${escapeHtml(project.name)}"
      >
        <span class="scroll-label">Scroll</span>
        <span class="scroll-stem" aria-hidden="true"></span>
      </a>
    </section>

    <section class="overview-section" id="ringkasan" aria-label="${escapeHtml(project.name)}">
      <div class="container">
        <div class="hero-grid">
          <div class="hero-copy reveal-on-scroll">
            <p class="eyebrow-meta">
              <span>Ciampea, Bogor</span>
              <span aria-hidden="true">Â·</span>
              <span>10 Menit ke Kampus IPB</span>
              <span aria-hidden="true">Â·</span>
              <span>KPR Subsidi FLPP</span>
            </p>
            <h2 class="hero-title">${escapeHtml(project.name)}</h2>
            <p class="hero-tagline">${escapeHtml(project.tagline)}</p>
            <p class="hero-desc">${escapeHtml(project.hero_subtitle)}</p>
            <p class="hero-address">${escapeHtml(project.location)}</p>

            <div class="hero-actions">
              <a href="#siteplan" class="btn btn-primary btn-lg">Pilih Unit &amp; Booking</a>
              <a href="#simulasi" class="btn btn-ghost btn-lg">Hitung Simulasi Biaya</a>
            </div>
          </div>

          <div class="hero-media">
            <div class="media-frame hero-image-frame">
              <img
                src="${escapeHtml(safeAssetUrl(project.hero_image))}"
                alt="Kawasan hunian modern ${escapeHtml(project.name)} di Ciampea, Bogor"
                referrerpolicy="no-referrer"
                loading="lazy"
                decoding="async"
                class="cover-img"
                data-fallback-title="${escapeHtml(project.short_name)}"
              >
              <div class="media-caption-bar">
                <span>Kawasan Hunian Asri Ciampea</span>
                <span aria-hidden="true">Â·</span>
                <span>${availableCount} Unit Tersedia Saat Ini</span>
              </div>
            </div>
          </div>
        </div>

        <div class="kpi-strip" aria-label="Ringkasan penawaran utama">
          <div class="kpi-cell">
            <span class="kpi-label">Booking Fee</span>
            <strong class="kpi-value tabular-nums">${formatRupiah(bookingFee)}</strong>
            <span class="kpi-note">Langsung pilih blok &amp; nomor unit</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Uang Muka (DP)</span>
            <strong class="kpi-value tabular-nums">${formatRupiah(dpAmount)}</strong>
            <span class="kpi-note">Tanpa uang muka, gratis KPR &amp; Notaris</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Total All-In Siap Huni</span>
            <strong class="kpi-value tabular-nums">${formatRupiah(totalAllIn)}</strong>
            <span class="kpi-note">Sudah termasuk dapur tertutup, bisa dicicil</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Akses Strategis</span>
            <strong class="kpi-value">10 Menit IPB</strong>
            <span class="kpi-note">Angsuran FLAT sampai lunas</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="keunggulan">
      <div class="container">
        <div class="section-head reveal-on-scroll">
          <p class="section-kicker">Mengapa Bumi Indah Lestari 2</p>
          <h2 class="section-title">Skema subsidi jelas dengan rumah siap langsung ditempati</h2>
          <p class="section-lead">Cocok untuk keluarga di Bogor Barat agar tidak terbebani biaya renovasi dapur puluhan juta setelah akad kredit.</p>
        </div>

        <div class="bento-grid">${benefitsHtml}</div>

        <div class="journey-block reveal-on-scroll">
          <div class="journey-header">
            <p class="section-kicker">Alur Pembelian</p>
            <h2 class="section-title">Tiga langkah mudah punya rumah tanpa biaya tersembunyi</h2>
          </div>
          <ol class="journey-grid">${journeyHtml}</ol>
        </div>
      </div>
    </section>

    <section class="section" id="tipe-rumah">
      <div class="container">
        <div class="section-head section-head-row reveal-on-scroll">
          <div>
            <p class="section-kicker">Tipe Rumah &amp; Spesifikasi</p>
            <h2 class="section-title">Pilihan tipe rumah dan kondisi dapur siap huni</h2>
          </div>
          <div class="segmented-control" role="tablist" aria-label="Pilih tipe rumah" id="house-type-tabs">
            ${houseTabsHtml}
          </div>
        </div>

        ${
          primaryHouse
            ? `
        <div class="house-showcase" id="house-showcase-panel">
          <div class="house-primary-grid">
            <div class="house-gallery-col">
              <div class="media-frame house-photo-frame">
                <img
                  id="house-main-image"
                  src="${escapeHtml(safeAssetUrl(primaryHouse.image_url))}"
                  alt="Fasad ${escapeHtml(primaryHouse.name)}"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  class="cover-img"
                >
              </div>
              <div class="house-meta-strip">
                <div class="meta-stat">
                  <span class="meta-stat-label">Luas Bangunan</span>
                  <strong class="meta-stat-val tabular-nums" id="house-building-area">${escapeHtml(primaryHouse.building_area)}</strong>
                </div>
                <div class="meta-stat">
                  <span class="meta-stat-label">Luas Tanah</span>
                  <strong class="meta-stat-val tabular-nums" id="house-land-area">${escapeHtml(primaryHouse.land_area)}</strong>
                </div>
                <div class="meta-stat">
                  <span class="meta-stat-label">Dimensi Kavling</span>
                  <strong class="meta-stat-val tabular-nums" id="house-dimensions">${escapeHtml(primaryHouse.dimensions)}</strong>
                </div>
                <div class="meta-stat">
                  <span class="meta-stat-label">Kamar Tidur / Mandi</span>
                  <strong class="meta-stat-val tabular-nums" id="house-rooms">${primaryHouse.bedrooms} Kamar Tidur · ${primaryHouse.bathrooms} Kamar Mandi</strong>
                </div>
              </div>
            </div>

            <div class="house-details-col">
              <p class="house-category-line" id="house-category">${escapeHtml(primaryHouse.category)}</p>
              <h3 class="house-name" id="house-name">${escapeHtml(primaryHouse.name)}</h3>
              <p class="house-tagline" id="house-tagline">${escapeHtml(primaryHouse.tagline)}</p>

              <div class="spec-columns">
                <div>
                  <h4 class="sub-heading">Spesifikasi Bangunan</h4>
                  <ul class="clean-list" id="house-specs-list">
                    ${primaryHouse.specs.map((sp) => `<li>${escapeHtml(sp)}</li>`).join('')}
                  </ul>
                </div>
                <div>
                  <h4 class="sub-heading">Keuntungan Pembeli</h4>
                  <ul class="clean-list" id="house-benefits-list">
                    ${primaryHouse.benefits.map((bn) => `<li>${escapeHtml(bn)}</li>`).join('')}
                  </ul>
                </div>
              </div>

              <div class="house-cta-row">
                <button type="button" class="btn btn-primary" id="select-house-type-btn" data-house-id="${escapeHtml(primaryHouse.id)}">
                  Gunakan Tipe Ini untuk Booking
                </button>
                <a href="#siteplan" class="btn btn-outline">Lihat Kavling Tersedia</a>
              </div>
            </div>
          </div>

          <div class="renovation-explorer reveal-on-scroll">
            <div class="renovation-head">
              <div>
                <p class="section-kicker">Perbandingan Kondisi Serah Terima</p>
                <h3 class="renovation-title">Sudah Ada Dapur: Bandingkan Sebelum &amp; Sesudah Paket Mutu</h3>
              </div>
              <div class="segmented-control" role="tablist" aria-label="Perbandingan sebelum dan sesudah renovasi">
                <button type="button" role="tab" class="seg-btn is-active" id="tab-after-btn" aria-selected="true" data-reno-mode="after">
                  Sesudah (Standar Bumi Indah Lestari 2)
                </button>
                <button type="button" role="tab" class="seg-btn" id="tab-before-btn" aria-selected="false" data-reno-mode="before">
                  Sebelum (Rumah Subsidi Biasa)
                </button>
              </div>
            </div>

            <div class="renovation-grid">
              <div class="media-frame renovation-photo-frame">
                <img
                  id="reno-compare-image"
                  src="${escapeHtml(safeAssetUrl(primaryHouse.after_image_url))}"
                  alt="Kondisi dapur tertutup siap huni Bumi Indah Lestari 2"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  class="cover-img"
                >
                <div class="media-caption-bar" id="reno-image-label">
                  Standar Serah Terima Â· Dapur Tertutup &amp; Siap Pakai
                </div>
              </div>

              <div class="renovation-copy">
                <h4 class="sub-heading" id="reno-mode-heading">Sudah Termasuk dalam Biaya Peningkatan Mutu (${formatRupiah(upgradeFee)})</h4>
                <p class="reno-caption" id="reno-caption-text">${escapeHtml(primaryHouse.after_caption)}</p>
                <ul class="upgrade-checklist" id="upgrade-checklist">${upgradeItemsHtml}</ul>
                <p class="reno-note">${escapeHtml(pricing.quality_upgrade_note)}</p>
              </div>
            </div>
          </div>
        </div>`
            : ''
        }
      </div>
    </section>

    <section class="section section-alt" id="siteplan">
      <div class="container">
        <div class="section-head section-head-row reveal-on-scroll">
          <div>
            <p class="section-kicker">Peta Kavling (Siteplan)</p>
            <h2 class="section-title">Pilih langsung kavling yang Anda inginkan</h2>
            <p class="section-lead">Klik kavling berstatus <strong>Tersedia</strong> untuk melihat ukuran, posisi jalan, dan mengunci pilihan Booking Fee ${formatRupiah(bookingFee)}.</p>
          </div>
          <div class="siteplan-summary" aria-live="polite">
            <span class="summary-stat"><strong class="tabular-nums" id="count-available">${availableCount}</strong> Tersedia</span>
            <span aria-hidden="true">Â·</span>
            <span class="summary-stat"><strong class="tabular-nums" id="count-booked">${bookedCount}</strong> Booked</span>
            <span aria-hidden="true">Â·</span>
            <span class="summary-stat"><strong class="tabular-nums" id="count-sold">${soldCount}</strong> Terjual</span>
          </div>
        </div>

        <div class="siteplan-toolbar">
          <div class="segmented-control" role="tablist" aria-label="Filter blok siteplan" id="block-filter-tabs">
            <button type="button" role="tab" class="seg-btn is-active" aria-selected="true" data-block-filter="ALL">Semua Blok</button>
            ${blockTabsHtml}
          </div>

          <div class="siteplan-legend" aria-label="Keterangan status kavling">
            <span class="legend-item"><span class="legend-swatch swatch-available" aria-hidden="true"></span>Tersedia</span>
            <span class="legend-item"><span class="legend-swatch swatch-booked" aria-hidden="true"></span>Booked</span>
            <span class="legend-item"><span class="legend-swatch swatch-sold" aria-hidden="true"></span>Terjual</span>
            <span class="legend-item"><span class="legend-swatch swatch-selected" aria-hidden="true"></span>Pilihan Anda</span>
          </div>
        </div>

        <div class="siteplan-layout">
          <div class="siteplan-canvas" aria-label="Peta blok kavling perumahan">
            <div class="siteplan-road">
              <span>Gerbang Utama Â· Jl. KH. Abdul Fatah</span>
              <span>Jalan Boulevard Cluster Lebar 6 Meter</span>
              <span>Arah Masjid &amp; Taman Bermain</span>
            </div>
            <div class="siteplan-blocks" id="siteplan-grid"></div>
          </div>

          <aside class="unit-inspector" aria-label="Detail kavling terpilih" id="unit-inspector">
            <p class="section-kicker">Detail Kavling</p>
            <h3 class="inspector-title" id="inspector-unit-title">Pilih Kavling pada Peta</h3>
            <p class="inspector-status-text" id="inspector-unit-status">Klik salah satu nomor blok di sebelah kiri untuk memeriksa status dan spesifikasi kavling.</p>

            <dl class="inspector-dl">
              <div class="dl-row"><dt>Blok &amp; Nomor</dt><dd class="tabular-nums" id="inspector-block-num">â€”</dd></div>
              <div class="dl-row"><dt>Tipe Bangunan</dt><dd id="inspector-house-type">â€”</dd></div>
              <div class="dl-row"><dt>Dimensi Kavling</dt><dd class="tabular-nums" id="inspector-dimensions">â€”</dd></div>
              <div class="dl-row"><dt>Posisi &amp; Orientasi</dt><dd id="inspector-position">â€”</dd></div>
              <div class="dl-row"><dt>Booking Fee</dt><dd class="tabular-nums" id="inspector-booking-fee">${formatRupiah(bookingFee)}</dd></div>
            </dl>

            <div class="inspector-actions">
              <button type="button" class="btn btn-primary btn-full" id="lock-unit-btn" disabled>
                Kunci Pilihan Unit Ini (${formatRupiah(bookingFee)})
              </button>
              <a href="${escapeHtml(defaultWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-full" id="inspector-wa-btn">
                Tanya Unit Ini via WhatsApp
              </a>
            </div>
            <p class="inspector-feedback" id="inspector-feedback" role="status" aria-live="polite"></p>
          </aside>
        </div>
      </div>
    </section>

    <section class="section" id="simulasi">
      <div class="container">
        <div class="section-head reveal-on-scroll">
          <p class="section-kicker">Rincian Biaya Setelah ACC Bank</p>
          <h2 class="section-title">Rincian biaya jelas sejak awal, tanpa biaya tersembunyi</h2>
          <p class="section-lead">Atur lama cicilan Biaya Peningkatan Mutu sebelum Akad Kredit dan lihat estimasi angsuran KPR Subsidi FLAT sampai lunas.</p>
        </div>

        <div class="simulator-grid">
          <div class="cost-ledger-card">
            <h3 class="card-heading">Rincian Biaya All-In</h3>
            <p class="card-sub">Berlaku untuk skema KPR Subsidi FLPP setelah persetujuan (ACC) bank.</p>
            <table class="ledger-table">
              <caption class="sr-only">Rincian biaya kepemilikan rumah subsidi</caption>
              <tbody>
                <tr>
                  <td><strong>Booking Fee</strong><span class="ledger-sub">Langsung pilih blok &amp; nomor kavling</span></td>
                  <td class="ledger-amount tabular-nums" id="ledger-booking">${formatRupiah(bookingFee)}</td>
                </tr>
                <tr>
                  <td><strong>Uang Muka / Down Payment (DP)</strong><span class="ledger-sub">Promo bebas uang muka</span></td>
                  <td class="ledger-amount tabular-nums" id="ledger-dp">${formatRupiah(dpAmount)}</td>
                </tr>
                <tr>
                  <td><strong>Biaya KPR Bank &amp; Biaya Notaris</strong><span class="ledger-sub">Ditanggung pengembang sepenuhnya</span></td>
                  <td class="ledger-amount tabular-nums text-emerald">Rp 0 (Gratis)</td>
                </tr>
                <tr>
                  <td><strong>Biaya Peningkatan Mutu</strong><span class="ledger-sub">Tutup dapur, dak talang air, dak toren, wastafel &amp; meja kompor</span></td>
                  <td class="ledger-amount tabular-nums" id="ledger-upgrade">${formatRupiah(upgradeFee)}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="ledger-total-row">
                  <td><strong>Total Biaya All-In</strong><span class="ledger-sub">Bisa dicicil sebelum Akad Kredit / rumah siap huni</span></td>
                  <td class="ledger-total-amount tabular-nums" id="ledger-total">${formatRupiah(totalAllIn)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div class="simulator-controls-card">
            <div class="sim-block">
              <div class="sim-label-row">
                <label for="upgrade-months-slider" class="sim-label">Cicilan Biaya Peningkatan Mutu (Sebelum Akad)</label>
                <strong class="sim-highlight tabular-nums" id="sim-months-label">${defaultMonths}Ã— Cicilan (${defaultMonths} Bulan)</strong>
              </div>
              <input type="range" id="upgrade-months-slider" class="range-slider" min="1" max="${maxMonths}" step="1" value="${defaultMonths}" aria-label="Jumlah bulan cicilan biaya peningkatan mutu">
              <div class="range-scale tabular-nums"><span>1Ã— (Tunai)</span><span>${maxMonths}Ã— (Maksimal)</span></div>

              <div class="sim-result-row">
                <div>
                  <span class="result-label">Angsuran Peningkatan Mutu per Bulan</span>
                  <strong class="result-value tabular-nums" id="sim-upgrade-monthly">${formatRupiah(Math.ceil(upgradeFee / defaultMonths))} / bln</strong>
                </div>
                <div>
                  <span class="result-label">Total Dibayar Saat Booking</span>
                  <strong class="result-value-sm tabular-nums" id="sim-booking-now">${formatRupiah(bookingFee)}</strong>
                </div>
              </div>
            </div>

            <hr class="hairline-divider">

            <div class="sim-block">
              <div class="sim-label-row">
                <span class="sim-label">Estimasi Angsuran KPR Subsidi (FLAT Sampai Lunas)</span>
                <span class="sim-meta tabular-nums">Bunga Tetap ${escapeHtml(pricing.kpr_interest_rate)}% / thn</span>
              </div>
              <div class="segmented-control tenor-control" role="group" aria-label="Pilih tenor KPR Subsidi" id="kpr-tenor-group">
                <button type="button" class="seg-btn" data-tenor="10" aria-pressed="false">10 Tahun</button>
                <button type="button" class="seg-btn is-active" data-tenor="15" aria-pressed="true">15 Tahun</button>
                <button type="button" class="seg-btn" data-tenor="20" aria-pressed="false">20 Tahun</button>
              </div>
              <div class="sim-result-row">
                <div>
                  <span class="result-label">Perkiraan Cicilan KPR FLAT / Bulan</span>
                  <strong class="result-value tabular-nums" id="sim-kpr-monthly">Rp 1.462.600 / bln</strong>
                </div>
                <div>
                  <span class="result-label">Plafon KPR Subsidi</span>
                  <strong class="result-value-sm tabular-nums" id="sim-kpr-plafon">${formatRupiah(pricing.subsidi_ceiling_price)}</strong>
                </div>
              </div>
              <a href="${escapeHtml(defaultWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-full" id="sim-wa-btn">
                Kirim Hasil Simulasi Ini ke WhatsApp Marketing
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="cek-kpr">
      <div class="container">
        <div class="quiz-shell">
          <div class="quiz-intro reveal-on-scroll">
            <p class="section-kicker">Cek Kelayakan KPR &amp; BI Checking</p>
            <h2 class="section-title">Cek kesiapan KPR Subsidi Anda sekarang</h2>
            <p class="section-lead">Langkah pertama pengajuan di Bumi Indah Lestari 2 adalah cek awal BI Checking (SLIK OJK) memakai foto KTP. Silakan jawab 3 pertanyaan singkat di bawah ini.</p>

            <ol class="quiz-steps-indicator" aria-label="Tahapan kuis kelayakan">
              <li class="quiz-step-dot is-active" data-step-ind="1"><span>01.</span> Penghasilan Bulanan</li>
              <li class="quiz-step-dot" data-step-ind="2"><span>02.</span> Status Rumah Pertama</li>
              <li class="quiz-step-dot" data-step-ind="3"><span>03.</span> Kesiapan KTP &amp; SLIK</li>
            </ol>
          </div>

          <div class="quiz-card">
            <form id="kpr-quiz-form" novalidate>
              <div class="quiz-pane" data-quiz-step="1">
                <h3 class="quiz-question">01. Berapa kisaran penghasilan bulanan Anda (atau gabungan pasangan)?</h3>
                <p class="quiz-hint">Program KPR Subsidi FLPP diperuntukkan bagi masyarakat berpenghasilan tetap maupun wiraswasta sesuai batas ketentuan pemerintah.</p>
                <div class="quiz-options" role="radiogroup" aria-label="Kisaran penghasilan bulanan">
                  <label class="quiz-option"><input type="radio" name="income" value="under_4"><span>Di bawah Rp 4.000.000 / bulan</span></label>
                  <label class="quiz-option"><input type="radio" name="income" value="4_to_6"><span>Rp 4.000.000 â€“ Rp 6.000.000 / bulan</span></label>
                  <label class="quiz-option"><input type="radio" name="income" value="6_to_8"><span>Rp 6.000.000 â€“ Rp 8.000.000 / bulan</span></label>
                  <label class="quiz-option"><input type="radio" name="income" value="above_8"><span>Di atas Rp 8.000.000 / bulan (Cek Skema Gabungan / Komersil)</span></label>
                </div>
                <p class="form-error" id="quiz-err-1" role="alert"></p>
                <div class="quiz-nav">
                  <button type="button" class="btn btn-primary" data-quiz-next="2">Lanjut ke Langkah 2</button>
                </div>
              </div>

              <div class="quiz-pane" data-quiz-step="2" hidden>
                <h3 class="quiz-question">02. Apakah ini pengajuan rumah pertama Anda?</h3>
                <p class="quiz-hint">Syarat utama subsidi pemerintah adalah pemohon belum pernah memiliki rumah atas nama pribadi dan belum pernah menerima subsidi KPR.</p>
                <div class="quiz-options" role="radiogroup" aria-label="Status kepemilikan rumah pertama">
                  <label class="quiz-option"><input type="radio" name="first_home" value="yes_first"><span>Ya, ini rumah pertama saya &amp; belum pernah KPR Subsidi</span></label>
                  <label class="quiz-option"><input type="radio" name="first_home" value="married_check"><span>Sudah menikah, pasangan belum memiliki rumah</span></label>
                  <label class="quiz-option"><input type="radio" name="first_home" value="already_owned"><span>Sudah pernah memiliki KPR sebelumnya (Konsultasi opsi non-subsidi)</span></label>
                </div>
                <p class="form-error" id="quiz-err-2" role="alert"></p>
                <div class="quiz-nav">
                  <button type="button" class="btn btn-outline" data-quiz-prev="1">Kembali</button>
                  <button type="button" class="btn btn-primary" data-quiz-next="3">Lanjut ke Langkah 3</button>
                </div>
              </div>

              <div class="quiz-pane" data-quiz-step="3" hidden>
                <h3 class="quiz-question">03. Kesiapan Foto KTP &amp; Riwayat BI Checking (SLIK OJK)</h3>
                <p class="quiz-hint">Isi data singkat agar tim marketing kami dapat membantu pengecekan BI Checking awal dengan cepat.</p>
                <div class="form-grid-2">
                  <div class="field-group">
                    <label for="quiz-name" class="field-label">Nama Lengkap Sesuai KTP</label>
                    <input type="text" id="quiz-name" name="buyer_name" class="text-input" placeholder="Contoh: Budi Santoso" required>
                  </div>
                  <div class="field-group">
                    <label for="quiz-phone" class="field-label">Nomor WhatsApp Aktif</label>
                    <input type="tel" id="quiz-phone" name="buyer_phone" class="text-input" placeholder="Contoh: 081234567890" required>
                  </div>
                </div>
                <div class="quiz-options" role="radiogroup" aria-label="Status riwayat kredit dan kesiapan KTP">
                  <label class="quiz-option"><input type="radio" name="ktp_status" value="ready_clean"><span>KTP siap difoto &amp; riwayat cicilan / paylater lancar tanpa tunggakan</span></label>
                  <label class="quiz-option"><input type="radio" name="ktp_status" value="ready_check"><span>KTP siap difoto, mohon bantu cek status BI Checking terlebih dahulu</span></label>
                  <label class="quiz-option"><input type="radio" name="ktp_status" value="need_guidance"><span>Pernah ada tunggakan kecil / butuh konsultasi perbaikan SLIK</span></label>
                </div>
                <p class="form-error" id="quiz-err-3" role="alert"></p>
                <div class="quiz-nav">
                  <button type="button" class="btn btn-outline" data-quiz-prev="2">Kembali</button>
                  <button type="submit" class="btn btn-primary">Lihat Hasil Kelayakan KPR</button>
                </div>
              </div>
            </form>

            <div class="quiz-result" id="quiz-result-panel" hidden aria-live="polite">
              <p class="section-kicker" id="quiz-result-kicker">Hasil Screening Awal</p>
              <h3 class="quiz-result-title" id="quiz-result-title"></h3>
              <p class="quiz-result-desc" id="quiz-result-desc"></p>
              <ul class="clean-list" id="quiz-result-steps"></ul>
              <div class="quiz-nav">
                <a href="${escapeHtml(defaultWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" id="quiz-wa-submit-btn">
                  Kirim Foto KTP untuk BI Checking via WhatsApp
                </a>
                <button type="button" class="btn btn-outline" id="quiz-reset-btn">Ulangi Kuis</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="lokasi">
      <div class="container">
        <div class="section-head reveal-on-scroll">
          <p class="section-kicker">Lokasi di Bogor Barat</p>
          <h2 class="section-title">10 Menit ke Kampus IPB Dramaga, akses harian mudah dijangkau</h2>
          <p class="section-lead">${escapeHtml(project.location)}</p>
        </div>

        <div class="location-grid">
          <div class="proximity-list">
            ${proximityHtml}
            <div class="location-actions">
              <a href="https://www.google.com/maps/search/?api=1&amp;query=${mapsQueryEnc}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                Buka Rute di Google Maps
              </a>
              <a href="${escapeHtml(defaultWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" id="location-wa-btn">
                Jadwalkan Survei Lokasi
              </a>
            </div>
          </div>

          <div class="map-frame-card">
            <iframe
              title="Peta lokasi ${escapeHtml(project.name)} dekat Kampus IPB Dramaga"
              src="https://maps.google.com/maps?q=${mapsQueryEnc}&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=&amp;output=embed"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              class="map-iframe"
            ></iframe>
            <div class="map-caption">
              <span>Jl. KH. Abdul Fatah, Bojong Jengkol, Cinangneng, Ciampea</span>
              <span>${escapeHtml(project.office_hours)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand-col">
        <strong class="footer-wordmark">${escapeHtml(project.name)}</strong>
        <p class="footer-address">${escapeHtml(project.location)}</p>
        <p class="footer-hours">Kantor Pemasaran Buka: ${escapeHtml(project.office_hours)}</p>
      </div>

      <nav class="footer-links" aria-label="Navigasi footer">
        <a href="#ringkasan">Ringkasan</a>
        <a href="#tipe-rumah">Tipe Rumah</a>
        <a href="#siteplan">Siteplan</a>
        <a href="#simulasi">Simulasi Biaya</a>
        <a href="#cek-kpr">Cek KPR</a>
        <a href="#lokasi">Lokasi</a>
      </nav>

      <div class="footer-meta">
        <span>Â© ${new Date().getFullYear()} ${escapeHtml(project.short_name)}</span>
        <span aria-hidden="true">Â·</span>
        <a href="/admin.php" class="admin-login-link" id="footer-admin-link">Admin Login</a>
      </div>
    </div>
  </footer>

  <div class="wa-conversion-bar" id="wa-conversion-bar" role="region" aria-label="Konfirmasi booking cepat WhatsApp">
    <div class="container wa-bar-inner">
      <div class="wa-bar-summary">
        <span class="wa-bar-label">Pilihan Anda</span>
        <strong class="wa-bar-selection" id="wa-bar-selection">
          ${escapeHtml(primaryHouse ? primaryHouse.name : 'Tipe 30/60 Subsidi Siap Huni')} Â· Belum pilih kavling Â· Booking ${formatRupiah(bookingFee)}
        </strong>
      </div>
      <a href="${escapeHtml(defaultWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary wa-bar-cta" id="floating-wa-btn">
        Chat WhatsApp Sekarang
      </a>
    </div>
  </div>

  <script>
    window.__PROPERTY_DATA__ = ${safeClientJson};
  </script>
  <script src="/script.js" defer></script>
</body>
</html>`;
}

function renderAdminHtml(opts: {
  data: PropertyData;
  session: AdminSession;
  needsFirstRunSetup: boolean;
  activeTab: 'houses' | 'units' | 'pricing';
  editHouseId?: string;
  editUnitId?: string;
  flashSuccess?: string;
  flashError?: string;
}): string {
  const { data, session, needsFirstRunSetup, activeTab, editHouseId, editUnitId, flashSuccess, flashError } = opts;
  const { project, pricing, house_types: houseTypes, units } = data;
  const csrf = escapeHtml(session.csrfToken);

  const alertHtml =
    (flashError ? `<div class="alert alert-error" role="alert">${escapeHtml(flashError)}</div>` : '') +
    (flashSuccess ? `<div class="alert alert-success" role="status">${escapeHtml(flashSuccess)}</div>` : '');

  if (!session.isSuperAdmin) {
    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Panel | ${escapeHtml(project.short_name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
  <script>document.documentElement.classList.add('js-ready');</script>
</head>
<body class="admin-body" data-page="admin">
  <main class="auth-shell">
    <div class="auth-card">
      <a href="/index.php" class="auth-back-link">â† Kembali ke Halaman Publik</a>
      <p class="section-kicker">Super User Panel</p>
      ${
        needsFirstRunSetup
          ? `<h1 class="auth-title">Inisialisasi Akun Super User</h1>
             <p class="auth-desc">Buat username dan kata sandi Super User untuk mengelola tipe rumah, status siteplan, dan promo secara aman.</p>`
          : `<h1 class="auth-title">Masuk Super User Admin</h1>
             <p class="auth-desc">Masukkan kredensial Super User untuk memperbarui data properti ${escapeHtml(project.short_name)}.</p>`
      }
      ${alertHtml}
      <form method="POST" action="/admin.php" class="auth-form">
        <input type="hidden" name="csrf_token" value="${csrf}">
        <input type="hidden" name="action" value="${needsFirstRunSetup ? 'setup_admin' : 'login'}">

        <div class="field-group">
          <label for="admin-username" class="field-label">Username Super User</label>
          <input type="text" id="admin-username" name="username" class="text-input" value="admin" required autocomplete="username">
        </div>
        <div class="field-group">
          <label for="admin-password" class="field-label">Kata Sandi</label>
          <input type="password" id="admin-password" name="password" class="text-input" required minlength="${needsFirstRunSetup ? '8' : '1'}" autocomplete="${needsFirstRunSetup ? 'new-password' : 'current-password'}" placeholder="${needsFirstRunSetup ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}">
        </div>
        ${
          needsFirstRunSetup
            ? `<div class="field-group">
                 <label for="admin-password-confirm" class="field-label">Konfirmasi Kata Sandi</label>
                 <input type="password" id="admin-password-confirm" name="password_confirm" class="text-input" required minlength="8" autocomplete="new-password" placeholder="Ulangi kata sandi">
               </div>`
            : ''
        }
        <button type="submit" class="btn btn-primary btn-full">
          ${needsFirstRunSetup ? 'Simpan &amp; Masuk Dashboard' : 'Masuk ke Dashboard'}
        </button>
      </form>
    </div>
  </main>
  <script src="/script.js" defer></script>
</body>
</html>`;
  }

  const editingHouse = editHouseId ? houseTypes.find((h) => h.id === editHouseId) || null : null;
  const editingUnit = editUnitId ? units.find((u) => u.id === editUnitId) || null : null;
  const countAvail = units.filter((u) => u.status === 'Available').length;
  const countBooked = units.filter((u) => u.status === 'Booked').length;
  const countSold = units.filter((u) => u.status === 'Sold').length;
  const totalAllIn = Number(pricing.booking_fee) + Number(pricing.dp_amount) + Number(pricing.quality_upgrade_fee);

  let tabContentHtml = '';

  if (activeTab === 'houses') {
    const houseListHtml = houseTypes
      .map(
        (ht) => `
        <article class="admin-list-item">
          <img src="${escapeHtml(safeAssetUrl(ht.image_url))}" alt="${escapeHtml(ht.name)}" class="admin-thumb" referrerpolicy="no-referrer">
          <div class="admin-item-body">
            <span class="item-kicker">${escapeHtml(ht.category)} Â· ${escapeHtml(ht.dimensions)}</span>
            <h3 class="item-title">${escapeHtml(ht.name)}</h3>
            <p class="item-desc">${escapeHtml(ht.tagline)}</p>
          </div>
          <div class="admin-item-actions">
            <a href="/admin.php?tab=houses&amp;edit_house=${encodeURIComponent(ht.id)}" class="btn btn-outline btn-sm">Edit</a>
            <form method="POST" action="/admin.php?tab=houses" class="inline-form" data-confirm-delete="Hapus tipe rumah ${escapeHtml(ht.name)}?">
              <input type="hidden" name="csrf_token" value="${csrf}">
              <input type="hidden" name="action" value="delete_house">
              <input type="hidden" name="house_id" value="${escapeHtml(ht.id)}">
              <button type="submit" class="btn btn-danger btn-sm">Hapus</button>
            </form>
          </div>
        </article>`
      )
      .join('');

    tabContentHtml = `
      <section class="admin-section">
        <div class="admin-split-grid">
          <div class="admin-card">
            <h1 class="card-heading">${editingHouse ? 'Edit Tipe Rumah' : 'Tambah Tipe Rumah / Cluster Baru'}</h1>
            <p class="card-sub">Perubahan akan langsung memperbarui etalase dan tab perbandingan Before/After di halaman publik.</p>
            <form method="POST" action="/admin.php?tab=houses" enctype="multipart/form-data" class="admin-form">
              <input type="hidden" name="csrf_token" value="${csrf}">
              <input type="hidden" name="action" value="save_house">
              <input type="hidden" name="house_id" value="${escapeHtml(editingHouse ? editingHouse.id : '')}">

              <div class="form-grid-2">
                <div class="field-group">
                  <label for="h-name" class="field-label">Nama Tipe Rumah</label>
                  <input type="text" id="h-name" name="name" class="text-input" required value="${escapeHtml(editingHouse ? editingHouse.name : '')}" placeholder="Contoh: Tipe 30/60 Subsidi Siap Huni">
                </div>
                <div class="field-group">
                  <label for="h-cat" class="field-label">Kategori</label>
                  <input type="text" id="h-cat" name="category" class="text-input" value="${escapeHtml(editingHouse ? editingHouse.category : 'KPR Subsidi FLPP')}">
                </div>
              </div>

              <div class="field-group">
                <label for="h-tagline" class="field-label">Deskripsi Singkat / Tagline</label>
                <textarea id="h-tagline" name="tagline" class="text-input" rows="2">${escapeHtml(editingHouse ? editingHouse.tagline : '')}</textarea>
              </div>

              <div class="form-grid-3">
                <div class="field-group"><label for="h-lb" class="field-label">Luas Bangunan</label><input type="text" id="h-lb" name="building_area" class="text-input" value="${escapeHtml(editingHouse ? editingHouse.building_area : '30 mÂ²')}"></div>
                <div class="field-group"><label for="h-lt" class="field-label">Luas Tanah</label><input type="text" id="h-lt" name="land_area" class="text-input" value="${escapeHtml(editingHouse ? editingHouse.land_area : '60 mÂ²')}"></div>
                <div class="field-group"><label for="h-dim" class="field-label">Dimensi Kavling</label><input type="text" id="h-dim" name="dimensions" class="text-input" value="${escapeHtml(editingHouse ? editingHouse.dimensions : '6m Ã— 10m')}"></div>
              </div>

              <div class="form-grid-2">
                <div class="field-group"><label for="h-bed" class="field-label">Kamar Tidur</label><input type="number" id="h-bed" name="bedrooms" class="text-input" min="1" max="10" value="${editingHouse ? editingHouse.bedrooms : 2}"></div>
                <div class="field-group"><label for="h-bath" class="field-label">Kamar Mandi</label><input type="number" id="h-bath" name="bathrooms" class="text-input" min="1" max="10" value="${editingHouse ? editingHouse.bathrooms : 1}"></div>
              </div>

              <div class="form-grid-2">
                <div class="field-group"><label for="h-img-url" class="field-label">URL Foto Utama Fasad</label><input type="text" id="h-img-url" name="image_url" class="text-input" value="${escapeHtml(editingHouse ? editingHouse.image_url : '')}"></div>
                <div class="field-group"><label for="h-img-file" class="field-label">Atau Unggah Foto Fasad (JPG/PNG/WebP)</label><input type="file" id="h-img-file" name="image_file" class="file-input" accept="image/jpeg,image/png,image/webp"></div>
              </div>

              <div class="form-grid-2">
                <div class="field-group"><label for="h-before-url" class="field-label">URL Foto Sebelum Renovasi</label><input type="text" id="h-before-url" name="before_image_url" class="text-input" value="${escapeHtml(editingHouse ? editingHouse.before_image_url : '')}"></div>
                <div class="field-group"><label for="h-after-url" class="field-label">URL Foto Sesudah (Siap Huni)</label><input type="text" id="h-after-url" name="after_image_url" class="text-input" value="${escapeHtml(editingHouse ? editingHouse.after_image_url : '')}"></div>
              </div>

              <div class="form-grid-2">
                <div class="field-group"><label for="h-before-cap" class="field-label">Keterangan Sebelum Renovasi</label><textarea id="h-before-cap" name="before_caption" class="text-input" rows="2">${escapeHtml(editingHouse ? editingHouse.before_caption : '')}</textarea></div>
                <div class="field-group"><label for="h-after-cap" class="field-label">Keterangan Sesudah (Siap Huni)</label><textarea id="h-after-cap" name="after_caption" class="text-input" rows="2">${escapeHtml(editingHouse ? editingHouse.after_caption : '')}</textarea></div>
              </div>

              <div class="form-grid-2">
                <div class="field-group"><label for="h-specs" class="field-label">Spesifikasi Teknis (1 baris = 1 poin)</label><textarea id="h-specs" name="specs" class="text-input" rows="4">${escapeHtml(editingHouse ? editingHouse.specs.join('\n') : '')}</textarea></div>
                <div class="field-group"><label for="h-benefits" class="field-label">Keuntungan Utama (1 baris = 1 poin)</label><textarea id="h-benefits" name="benefits" class="text-input" rows="4">${escapeHtml(editingHouse ? editingHouse.benefits.join('\n') : '')}</textarea></div>
              </div>

              <div class="form-actions">
                <button type="submit" class="btn btn-primary">${editingHouse ? 'Simpan Perubahan Tipe' : 'Tambah Tipe Rumah'}</button>
                ${editingHouse ? '<a href="/admin.php?tab=houses" class="btn btn-outline">Batal Edit</a>' : ''}
              </div>
            </form>
          </div>

          <div class="admin-card">
            <h2 class="card-heading">Daftar Tipe Rumah Aktif</h2>
            <p class="card-sub">Total ${houseTypes.length} tipe rumah ditampilkan di website publik.</p>
            <div class="admin-list">${houseListHtml}</div>
          </div>
        </div>
      </section>`;
  } else if (activeTab === 'units') {
    const typeOptionsHtml = houseTypes
      .map(
        (ht) =>
          `<option value="${escapeHtml(ht.id)}" ${editingUnit && editingUnit.house_type_id === ht.id ? 'selected' : ''}>${escapeHtml(ht.name)}</option>`
      )
      .join('');

    const unitRowsHtml = units
      .map((u) => {
        const statusBtns = (
          [
            ['Available', 'Tersedia'],
            ['Booked', 'Booked'],
            ['Sold', 'Terjual'],
          ] as const
        )
          .map(
            ([statusKey, statusLabel]) => `
            <form method="POST" action="/admin.php?tab=units" class="inline-form">
              <input type="hidden" name="csrf_token" value="${csrf}">
              <input type="hidden" name="action" value="toggle_unit_status">
              <input type="hidden" name="unit_id" value="${escapeHtml(u.id)}">
              <input type="hidden" name="status" value="${statusKey}">
              <button type="submit" class="status-btn status-${statusKey.toLowerCase()} ${u.status === statusKey ? 'is-active' : ''}" aria-label="Ubah status ${escapeHtml(u.number)} ke ${statusLabel}">
                ${statusLabel}
              </button>
            </form>`
          )
          .join('');

        return `
          <tr>
            <td>
              <strong class="tabular-nums">${escapeHtml(u.number)}</strong>
              <div class="table-sub">${escapeHtml(u.block)} Â· ${escapeHtml(u.dimensions)}</div>
            </td>
            <td>
              <div>${escapeHtml(u.house_type_name)}</div>
              <div class="table-sub">${escapeHtml(u.position)}</div>
            </td>
            <td><div class="status-toggle-group" role="group" aria-label="Status kavling ${escapeHtml(u.number)}">${statusBtns}</div></td>
            <td>
              <div class="row-actions">
                <a href="/admin.php?tab=units&amp;edit_unit=${encodeURIComponent(u.id)}" class="btn btn-outline btn-xs">Edit</a>
                <form method="POST" action="/admin.php?tab=units" class="inline-form" data-confirm-delete="Hapus kavling ${escapeHtml(u.number)}?">
                  <input type="hidden" name="csrf_token" value="${csrf}">
                  <input type="hidden" name="action" value="delete_unit">
                  <input type="hidden" name="unit_id" value="${escapeHtml(u.id)}">
                  <button type="submit" class="btn btn-danger btn-xs">Hapus</button>
                </form>
              </div>
            </td>
          </tr>`;
      })
      .join('');

    tabContentHtml = `
      <section class="admin-section">
        <div class="admin-split-grid">
          <div class="admin-card">
            <h1 class="card-heading">${editingUnit ? 'Edit Data Kavling' : 'Tambah Kavling Siteplan Baru'}</h1>
            <p class="card-sub">Tambahkan nomor blok &amp; unit baru, lalu ubah status ketersediaan langsung dari daftar di samping.</p>
            <form method="POST" action="/admin.php?tab=units" class="admin-form">
              <input type="hidden" name="csrf_token" value="${csrf}">
              <input type="hidden" name="action" value="save_unit">
              <input type="hidden" name="unit_id" value="${escapeHtml(editingUnit ? editingUnit.id : '')}">

              <div class="form-grid-2">
                <div class="field-group"><label for="u-block" class="field-label">Nama Blok</label><input type="text" id="u-block" name="block" class="text-input" required value="${escapeHtml(editingUnit ? editingUnit.block : 'Blok A')}"></div>
                <div class="field-group"><label for="u-number" class="field-label">Nomor Kavling</label><input type="text" id="u-number" name="number" class="text-input" required value="${escapeHtml(editingUnit ? editingUnit.number : '')}" placeholder="Contoh: A-06"></div>
              </div>
              <div class="field-group"><label for="u-type" class="field-label">Tipe Rumah</label><select id="u-type" name="house_type_id" class="text-input">${typeOptionsHtml}</select></div>
              <div class="form-grid-2">
                <div class="field-group"><label for="u-dim" class="field-label">Dimensi Tanah</label><input type="text" id="u-dim" name="dimensions" class="text-input" value="${escapeHtml(editingUnit ? editingUnit.dimensions : '6m Ã— 10m')}"></div>
                <div class="field-group">
                  <label for="u-status" class="field-label">Status Ketersediaan</label>
                  <select id="u-status" name="status" class="text-input">
                    <option value="Available" ${!editingUnit || editingUnit.status === 'Available' ? 'selected' : ''}>Available (Tersedia)</option>
                    <option value="Booked" ${editingUnit && editingUnit.status === 'Booked' ? 'selected' : ''}>Booked</option>
                    <option value="Sold" ${editingUnit && editingUnit.status === 'Sold' ? 'selected' : ''}>Sold (Terjual)</option>
                  </select>
                </div>
              </div>
              <div class="field-group"><label for="u-pos" class="field-label">Posisi &amp; Catatan Lokasi</label><input type="text" id="u-pos" name="position" class="text-input" value="${escapeHtml(editingUnit ? editingUnit.position : 'Hadap Timur Â· Jalan Utama 6m')}"></div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">${editingUnit ? 'Simpan Perubahan Kavling' : 'Tambah Kavling ke Siteplan'}</button>
                ${editingUnit ? '<a href="/admin.php?tab=units" class="btn btn-outline">Batal Edit</a>' : ''}
              </div>
            </form>
          </div>

          <div class="admin-card">
            <h2 class="card-heading">Manajer Status Kavling Live</h2>
            <p class="card-sub">Klik tombol status untuk langsung memperbarui peta siteplan publik secara real-time.</p>
            <div class="table-scroll">
              <table class="admin-table">
                <thead><tr><th>Kavling</th><th>Tipe &amp; Posisi</th><th>Status Live</th><th>Aksi</th></tr></thead>
                <tbody>${unitRowsHtml}</tbody>
              </table>
            </div>
          </div>
        </div>
      </section>`;
  } else {
    tabContentHtml = `
      <section class="admin-section">
        <div class="admin-card admin-card-wide">
          <h1 class="card-heading">Editor Biaya, Promo &amp; Kontak WhatsApp</h1>
          <p class="card-sub">Perbarui nominal Booking Fee, DP, Biaya Peningkatan Mutu, tenor cicilan, dan nomor WhatsApp marketing tanpa menyentuh kode.</p>
          <form method="POST" action="/admin.php?tab=pricing" class="admin-form">
            <input type="hidden" name="csrf_token" value="${csrf}">
            <input type="hidden" name="action" value="save_pricing_promo">

            <h2 class="sub-heading">Identitas Proyek &amp; WhatsApp Sales</h2>
            <div class="form-grid-2">
              <div class="field-group"><label for="p-name" class="field-label">Nama Proyek Utama</label><input type="text" id="p-name" name="project_name" class="text-input" required value="${escapeHtml(project.name)}"></div>
              <div class="field-group"><label for="p-short" class="field-label">Nama Singkat (Header &amp; Footer)</label><input type="text" id="p-short" name="short_name" class="text-input" required value="${escapeHtml(project.short_name)}"></div>
            </div>
            <div class="field-group"><label for="p-tagline" class="field-label">Tagline Utama</label><input type="text" id="p-tagline" name="tagline" class="text-input" value="${escapeHtml(project.tagline)}"></div>
            <div class="field-group"><label for="p-hero-sub" class="field-label">Subjudul Hero</label><textarea id="p-hero-sub" name="hero_subtitle" class="text-input" rows="2">${escapeHtml(project.hero_subtitle)}</textarea></div>
            <div class="form-grid-3">
              <div class="field-group"><label for="p-location" class="field-label">Alamat Lengkap Lokasi</label><input type="text" id="p-location" name="location" class="text-input" value="${escapeHtml(project.location)}"></div>
              <div class="field-group"><label for="p-wa" class="field-label">Nomor WhatsApp Marketing (628...)</label><input type="text" id="p-wa" name="whatsapp_number" class="text-input tabular-nums" required value="${escapeHtml(project.whatsapp_number)}"></div>
              <div class="field-group"><label for="p-sales" class="field-label">Nama Tim / Sales Marketing</label><input type="text" id="p-sales" name="sales_name" class="text-input" value="${escapeHtml(project.sales_name)}"></div>
            </div>
            <div class="field-group"><label for="p-hours" class="field-label">Jam Operasional Kantor Pemasaran</label><input type="text" id="p-hours" name="office_hours" class="text-input" value="${escapeHtml(project.office_hours)}"></div>

            <hr class="hairline-divider">
            <h2 class="sub-heading">Rincian Biaya &amp; Parameter Simulasi KPR</h2>
            <div class="form-grid-3">
              <div class="field-group"><label for="c-booking" class="field-label">Booking Fee (Rp)</label><input type="number" id="c-booking" name="booking_fee" class="text-input tabular-nums" min="0" step="50000" value="${Number(pricing.booking_fee)}"></div>
              <div class="field-group"><label for="c-dp" class="field-label">Uang Muka / DP (Rp)</label><input type="number" id="c-dp" name="dp_amount" class="text-input tabular-nums" min="0" step="50000" value="${Number(pricing.dp_amount)}"></div>
              <div class="field-group"><label for="c-upgrade" class="field-label">Biaya Peningkatan Mutu (Rp)</label><input type="number" id="c-upgrade" name="quality_upgrade_fee" class="text-input tabular-nums" min="0" step="100000" value="${Number(pricing.quality_upgrade_fee)}"></div>
            </div>
            <div class="form-grid-3">
              <div class="field-group"><label for="c-max-months" class="field-label">Maksimal Cicilan Mutu (Bulan)</label><input type="number" id="c-max-months" name="installment_max_months" class="text-input tabular-nums" min="1" max="24" value="${Number(pricing.installment_max_months)}"></div>
              <div class="field-group"><label for="c-plafon" class="field-label">Plafon Harga KPR Subsidi (Rp)</label><input type="number" id="c-plafon" name="subsidi_ceiling_price" class="text-input tabular-nums" min="50000000" step="1000000" value="${Number(pricing.subsidi_ceiling_price)}"></div>
              <div class="field-group"><label for="c-rate" class="field-label">Bunga KPR Flat (% / Tahun)</label><input type="number" id="c-rate" name="kpr_interest_rate" class="text-input tabular-nums" min="1" max="20" step="0.1" value="${Number(pricing.kpr_interest_rate)}"></div>
            </div>
            <div class="field-group"><label for="c-upgrade-note" class="field-label">Catatan Biaya Peningkatan Mutu</label><textarea id="c-upgrade-note" name="quality_upgrade_note" class="text-input" rows="2">${escapeHtml(pricing.quality_upgrade_note)}</textarea></div>
            <div class="field-group"><label for="c-upgrade-items" class="field-label">Daftar Item Termasuk Peningkatan Mutu (1 baris = 1 item)</label><textarea id="c-upgrade-items" name="quality_upgrade_items" class="text-input" rows="5">${escapeHtml((pricing.quality_upgrade_items || []).join('\n'))}</textarea></div>
            <div class="form-actions"><button type="submit" class="btn btn-primary">Simpan Pengaturan Biaya &amp; Promo</button></div>
          </form>
        </div>
      </section>`;
  }

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Panel | ${escapeHtml(project.short_name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
  <script>document.documentElement.classList.add('js-ready');</script>
</head>
<body class="admin-body" data-page="admin">
  <header class="site-header admin-header">
    <div class="container header-inner">
      <a href="/admin.php" class="brand-wordmark">Admin Â· ${escapeHtml(project.short_name)}</a>
      <nav class="primary-nav" aria-label="Menu admin">
        <a href="/admin.php?tab=houses" class="nav-link ${activeTab === 'houses' ? 'is-current' : ''}">Tipe Rumah</a>
        <a href="/admin.php?tab=units" class="nav-link ${activeTab === 'units' ? 'is-current' : ''}">Siteplan &amp; Unit</a>
        <a href="/admin.php?tab=pricing" class="nav-link ${activeTab === 'pricing' ? 'is-current' : ''}">Biaya &amp; Promo</a>
        <a href="/index.php" class="nav-link">Lihat Website Publik</a>
      </nav>
      <div class="header-action">
        <form method="POST" action="/admin.php" class="inline-form">
          <input type="hidden" name="csrf_token" value="${csrf}">
          <input type="hidden" name="action" value="logout">
          <button type="submit" class="btn btn-outline btn-sm">Keluar</button>
        </form>
      </div>
    </div>
  </header>

  <main class="admin-main">
    <div class="container">
      <nav class="admin-mobile-tabs" aria-label="Navigasi admin seluler">
        <a href="/admin.php?tab=houses" class="btn btn-sm ${activeTab === 'houses' ? 'btn-primary' : 'btn-outline'}">Tipe Rumah</a>
        <a href="/admin.php?tab=units" class="btn btn-sm ${activeTab === 'units' ? 'btn-primary' : 'btn-outline'}">Siteplan &amp; Unit</a>
        <a href="/admin.php?tab=pricing" class="btn btn-sm ${activeTab === 'pricing' ? 'btn-primary' : 'btn-outline'}">Biaya &amp; Promo</a>
        <a href="/index.php" class="btn btn-sm btn-outline">Website Publik</a>
      </nav>
      ${alertHtml}
      <section class="admin-kpi-grid" aria-label="Ringkasan inventori properti">
        <div class="kpi-cell"><span class="kpi-label">Tipe Rumah Aktif</span><strong class="kpi-value tabular-nums">${houseTypes.length} Tipe</strong><span class="kpi-note">Tampil di etalase publik</span></div>
        <div class="kpi-cell"><span class="kpi-label">Kavling Tersedia</span><strong class="kpi-value tabular-nums text-emerald">${countAvail} Unit</strong><span class="kpi-note">Siap dipilih calon pembeli</span></div>
        <div class="kpi-cell"><span class="kpi-label">Status Booked</span><strong class="kpi-value tabular-nums">${countBooked} Unit</strong><span class="kpi-note">Menunggu proses BI Checking / Akad</span></div>
        <div class="kpi-cell"><span class="kpi-label">Total All-In Saat Ini</span><strong class="kpi-value tabular-nums">${formatRupiah(totalAllIn)}</strong><span class="kpi-note">Terjual: ${countSold} unit</span></div>
      </section>
      ${tabContentHtml}
    </div>
  </main>

  <dialog class="confirm-dialog" id="admin-confirm-dialog" aria-labelledby="confirm-dialog-title">
    <div class="confirm-dialog-box">
      <h2 class="card-heading" id="confirm-dialog-title">Konfirmasi Hapus Data</h2>
      <p class="card-sub" id="confirm-dialog-message">Apakah Anda yakin ingin menghapus item ini?</p>
      <div class="form-actions">
        <button type="button" class="btn btn-outline" id="confirm-cancel-btn">Batal</button>
        <button type="button" class="btn btn-danger" id="confirm-proceed-btn">Ya, Hapus</button>
      </div>
    </div>
  </dialog>
  <script src="/script.js" defer></script>
</body>
</html>`;
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// JSON body parser for API requests
app.use(express.json({ limit: '10mb' }));

// CORS for API endpoints
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

// ============ JSON API (React admin + public site) ============
// Single source of truth: data.json. Every write is validated, normalized, and saved atomically so
// the admin panel and the public website always read exactly the same house types and units.

type HouseTypeRecord = PropertyData['house_types'][number];
type UnitRecord = PropertyData['units'][number];
type VideoRecord = NonNullable<PropertyData['videos']>[number];
type ArticleRecord = NonNullable<PropertyData['articles']>[number];

const HOUSE_TYPE_ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const DATA_IMAGE_HEADER_RE = /^data:image\/(png|jpe?g|webp|gif);base64,/i;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024;

const DEFAULT_VIDEO_RECORDS: VideoRecord[] = [
  {
    id: 'card-1',
    category: 'tour',
    categoryLabel: 'House Tour',
    metaLabel: 'Tipe 30/60 • Ciampea',
    duration: '00:45',
    title: 'House Tour Tipe 30/60',
    description: 'Intip interior modern minimalis dengan pencahayaan alami maksimal dan tata ruang lega.',
    video_url: '',
    fallbackImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    modalTitle: 'House Tour Tipe 30/60 – Bumi Indah Lestari 2',
    modalDesc:
      'Tinjau langsung tata ruang efisien dengan 2 kamar tidur, ruang tamu lega, dan plafon tinggi yang memaksimalkan sirkulasi udara alami di kawasan Ciampea, Bogor.',
    modalSpecs: [
      'Luas Bangunan 30 m² / Tanah 60 m²',
      '2 Kamar Tidur & 1 Kamar Mandi',
      'Carport Luas & Taman Depan Asri',
      'Rangka Atap Baja Ringan & Dinding Double',
    ],
  },
  {
    id: 'card-2',
    category: 'akses',
    categoryLabel: 'Lingkungan & Akses',
    metaLabel: 'Lokasi Strategis • Bogor',
    duration: '00:38',
    title: 'Akses Dekat Kampus IPB & Tol',
    description: 'Mobilitas harian super praktis dekat kawasan pendidikan IPB Dramaga dan akses transportasi utama.',
    video_url: '',
    fallbackImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    modalTitle: 'Akses Strategis Dekat Kampus IPB & Tol BORR',
    modalDesc:
      'Lokasi emas di Ciampea, Bogor dengan konektivitas cepat menuju Kampus IPB Dramaga, akses Tol Lingkar Luar Bogor, serta fasilitas pendidikan dan kesehatan.',
    modalSpecs: [
      '± 15 Menit ke Kampus IPB Dramaga',
      'Akses Mudah Menuju Tol BORR & Stasiun Bogor',
      'Dekat RSUD Leuwiliang & Pusat Perbelanjaan',
      'Jalan Lingkungan Cor Beton & One Gate System',
    ],
  },
  {
    id: 'card-3',
    category: 'promo',
    categoryLabel: 'Progress & Kualitas',
    metaLabel: 'Update Lapangan',
    duration: '00:52',
    title: 'Progress Pembangunan & Kualitas Bangunan',
    description: 'Transparansi progres konstruksi dan standar material pilihan untuk kenyamanan jangka panjang.',
    video_url: '',
    fallbackImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
    modalTitle: 'Progress Pembangunan & Kualitas Material',
    modalDesc:
      'Komitmen Pangestu Properti menghadirkan hunian kokoh dengan pengawasan teknis ketat di setiap tahap pembangunan unit di Bumi Indah Lestari 2.',
    modalSpecs: [
      'Pondasi Batu Kali & Struktur Beton Bertulang',
      'Dinding Hebel Plester Aci & Cat Weatherproof',
      'Kusen Aluminium & Sanitair Berkualitas',
      'Legalitas SHGB / SHM & PBG Terjamin',
    ],
  },
  {
    id: 'card-4',
    category: 'promo',
    categoryLabel: 'Promo Terbatas',
    metaLabel: 'Penawaran Eksklusif',
    duration: '00:30',
    title: 'Promo Booking 1,85 Juta & DP 0%',
    description: 'Miliki hunian eksklusif di Ciampea Bogor tanpa beban DP besar. Kuota unit promo terbatas!',
    video_url: '',
    fallbackImage: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80',
    modalTitle: 'Promo Spesial: Booking 1,85 Juta & DP 0% All-In',
    modalDesc:
      'Kesempatan terbatas memiliki rumah idaman di Bumi Indah Lestari 2 dengan skema pembiayaan ringan, bebas biaya-biaya awal, dan cicilan terjangkau.',
    modalSpecs: [
      'Cukup Booking Fee Rp 1,85 Juta',
      'Promo DP 0% (Tanpa Uang Muka)',
      'Gratis Biaya KPR, BPHTB & Notaris*',
      'Bonus Kanopi / Toren Air untuk Unit Terpilih',
    ],
  },
];

function ensureVideosList(data: PropertyData): VideoRecord[] {
  if (!Array.isArray(data.videos)) {
    data.videos = DEFAULT_VIDEO_RECORDS.map((v) => ({ ...v, modalSpecs: [...v.modalSpecs] }));
  }
  return data.videos;
}

function normalizeVideoCategory(value: unknown): VideoRecord['category'] {
  if (value === 'tour' || value === 'akses' || value === 'promo') return value;
  return 'tour';
}

function defaultCategoryLabel(category: VideoRecord['category']): string {
  if (category === 'akses') return 'Lingkungan & Akses';
  if (category === 'promo') return 'Promo & Progress';
  return 'House Tour';
}

function safeVideoUrl(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return '';
  if (/^uploads\//i.test(raw)) return `/${raw}`;
  return /^(https?:\/\/|\/)/i.test(raw) ? raw : '';
}

function sanitizeVideoRecord(input: Record<string, unknown>, id: string, previous?: VideoRecord): VideoRecord {
  const category = normalizeVideoCategory(input.category ?? previous?.category);
  const title = cleanText(input.title, previous?.title || 'Video Properti Baru', 180);
  const rawFallback = 'fallbackImage' in input ? persistImageField(input.fallbackImage) : previous?.fallbackImage || '';
  const fallbackImage = rawFallback
    ? (/^uploads\//i.test(rawFallback) ? `/${rawFallback}` : rawFallback)
    : '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg';
  const rawVideoUrl = 'video_url' in input ? safeVideoUrl(input.video_url) : previous?.video_url || '';

  return {
    id,
    category,
    categoryLabel: cleanText(input.categoryLabel, previous?.categoryLabel || defaultCategoryLabel(category), 80),
    metaLabel: cleanText(input.metaLabel, previous?.metaLabel || 'Pangestu Properti • Bogor', 100),
    duration: cleanText(input.duration, previous?.duration || '00:45', 20),
    title,
    description: cleanText(input.description, previous?.description || '', 500),
    video_url: rawVideoUrl,
    fallbackImage,
    modalTitle: cleanText(input.modalTitle, previous?.modalTitle || title, 200),
    modalDesc: cleanText(input.modalDesc, previous?.modalDesc || cleanText(input.description, '', 500), 800),
    modalSpecs: Array.isArray(input.modalSpecs)
      ? cleanList(input.modalSpecs)
      : previous?.modalSpecs || ['Lokasi Strategis Ciampea, Bogor', 'Rumah Subsidi Siap Huni'],
    createdAt: previous?.createdAt || new Date().toISOString(),
  };
}

function detectVideoExtension(buf: Buffer, filename: string, contentType: string): string | null {
  if (buf.length < 12) return null;
  const extMatch = filename.toLowerCase().match(/\.(mp4|webm|mov|m4v|ogg)$/);
  const extFromName = extMatch ? extMatch[1] : null;
  const boxType = buf.slice(4, 8).toString('ascii');
  if (['ftyp', 'moov', 'mdat', 'free', 'wide', 'skip', 'pnot'].includes(boxType)) {
    return extFromName === 'mov' ? 'mov' : extFromName === 'm4v' ? 'm4v' : 'mp4';
  }
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return 'webm';
  }
  if (buf.slice(0, 4).toString('ascii') === 'OggS') {
    return 'ogg';
  }
  if (extFromName && /^video\//i.test(contentType)) {
    return extFromName;
  }
  return null;
}

function parseMultipartVideoUpload(req: Request): Promise<{ filename: string; contentType: string; data: Buffer }> {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers['content-type'] || '');
    if (!contentType.startsWith('multipart/form-data')) {
      reject(new Error('Format unggahan harus multipart/form-data.'));
      return;
    }
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!boundaryMatch) {
      reject(new Error('Boundary multipart tidak ditemukan.'));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_VIDEO_UPLOAD_BYTES + 1024 * 1024) {
        settled = true;
        reject(Object.assign(new Error('Ukuran video melebihi batas maksimal 100 MB.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const bodyBuf = Buffer.concat(chunks);
      const boundary = '--' + (boundaryMatch[1] || boundaryMatch[2]).trim();
      const boundaryBuf = Buffer.from(boundary);

      let pos = bodyBuf.indexOf(boundaryBuf);
      while (pos !== -1) {
        pos += boundaryBuf.length;
        if (bodyBuf.slice(pos, pos + 2).toString('utf-8') === '--') break;
        if (bodyBuf.slice(pos, pos + 2).toString('utf-8') === '\r\n') pos += 2;
        const nextPos = bodyBuf.indexOf(boundaryBuf, pos);
        if (nextPos === -1) break;

        const partBuf = bodyBuf.slice(pos, nextPos - 2);
        const headerEnd = partBuf.indexOf(Buffer.from('\r\n\r\n'));
        if (headerEnd !== -1) {
          const headerStr = partBuf.slice(0, headerEnd).toString('utf-8');
          const contentBuf = partBuf.slice(headerEnd + 4);
          const fileMatch = headerStr.match(/filename="([^"]*)"/i);
          const ctMatch = headerStr.match(/Content-Type:\s*([^\r\n]+)/i);
          if (fileMatch && fileMatch[1] && contentBuf.length > 0) {
            resolve({
              filename: fileMatch[1],
              contentType: ctMatch ? ctMatch[1].trim() : 'application/octet-stream',
              data: contentBuf,
            });
            return;
          }
        }
        pos = nextPos;
      }

      reject(new Error('File video tidak ditemukan pada permintaan unggahan.'));
    });
  });
}

function cleanupUploadedVideoIfUnused(videoUrl: string, data: PropertyData): void {
  const normalized = videoUrl.replace(/^\/+/, '');
  if (!normalized.startsWith('uploads/vid_')) return;
  const stillReferenced = (data.videos || []).some((v) => v.video_url.replace(/^\/+/, '') === normalized);
  if (stillReferenced) return;
  const targetPath = path.resolve(UPLOADS_DIR, normalized.slice('uploads/'.length));
  if (targetPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(targetPath)) {
    try {
      fs.unlinkSync(targetPath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

const DEFAULT_ARTICLE_RECORDS: ArticleRecord[] = [
  {
    id: 'art-1',
    category: 'Akad Kredit',
    title: 'Akad Massal Tahap 2 Berjalan Lancar: 18 Keluarga Resmi Miliki Hunian Impian',
    excerpt:
      'Sebanyak 18 keluarga muda dan karyawan resmi menandatangani akad KPR bersubsidi FLPP bersama mitra perbankan dengan proses cepat dan pendampingan penuh.',
    content:
      'Pangestu Properti kembali menyelenggarakan Akad Kredit KPR Subsidi Tahap 2 bagi calon penghuni Bumi Indah Lestari 2 di kawasan Ciampea, Bogor. Seluruh proses penandatanganan dokumen berlangsung tertib bersama tim notaris rekanan dan pihak perbankan.\n\nMelalui pendampingan pemberkasan sejak tahap awal survei hingga verifikasi SLIK OJK, para konsumen dapat menyelesaikan seluruh tahapan tanpa kendala berarti. Banyak peserta akad yang memanfaatkan skema DP ringan dan cicilan tetap sepanjang tenor.\n\nSetelah proses akad selesai, tim lapangan langsung menjadwalkan pemeriksaan akhir unit (checklist kualitas) bersama masing-masing pemilik rumah sebelum jadwal serah terima kunci.',
    date: '2026-12-05',
    readTime: '4 mnt baca',
    location: 'Kantor Pemasaran Ciampea, Bogor',
    author: 'Tim KPR & Legal',
    image_url: '/FotoTampilan/PerumahanModerndiLembahBerkabut.png',
    gallery_images: [
      '/FotoTampilan/PerumahanModerndiLembahBerkabut.png',
      '/FotoRumah/TipeDelima3D.jpeg',
      '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
    ],
    highlights: [
      'Pendampingan pemberkasan KPR hingga disetujui bank',
      'Legalitas SHGB / SHM & PBG siap diverifikasi langsung',
      'Angsuran tetap (flat) hingga lunas untuk unit subsidi FLPP',
      'Langsung masuk jadwal inspeksi unit bersama pemilik',
    ],
    featured: true,
    createdAt: '2026-12-05T09:00:00.000Z',
  },
  {
    id: 'art-2',
    category: 'Progres Lapangan',
    title: 'Update Konstruksi Blok B & C: Infrastruktur Jalan & Pengecoran Saluran Rampung',
    excerpt:
      'Pekerjaan pemadatan jalan lingkungan, pemasangan saluran drainase tertutup, dan finishing atap baja ringan pada unit siap huni terus dikebut sesuai jadwal.',
    content:
      'Tim teknis lapangan Pangestu Properti terus memantau kualitas pengerjaan di Blok B dan Blok C Bumi Indah Lestari 2. Minggu ini, pekerjaan saluran drainase lingkungan telah tersambung menyeluruh guna memastikan kawasan bebas genangan saat musim hujan.\n\nPada struktur bangunan, seluruh unit menggunakan dinding hebel plester aci yang rapi, rangka atap baja ringan standar SNI, serta kusen aluminium yang tahan terhadap perubahan cuaca dan rayap.\n\nCalon pembeli diperbolehkan meninjau langsung proses konstruksi di lapangan setiap hari agar mendapatkan transparansi penuh terhadap material yang digunakan.',
    date: '2026-12-01',
    readTime: '3 mnt baca',
    location: 'Blok B & C Bumi Indah Lestari 2',
    author: 'Tim Teknis & Lapangan',
    image_url: '/src/assets/images/house_type_30_60_1796268373465.jpg',
    gallery_images: [
      '/src/assets/images/house_type_30_60_1796268373465.jpg',
      '/FotoRumah/TipeRumahSubsidi.png',
    ],
    highlights: [
      'Drainase lingkungan tersambung rapi & anti-genangan',
      'Struktur beton bertulang & dinding hebel presisi',
      'Terbuka untuk inspeksi progres langsung oleh konsumen',
    ],
    featured: false,
    createdAt: '2026-12-01T10:30:00.000Z',
  },
  {
    id: 'art-3',
    category: 'Serah Terima',
    title: 'Serah Terima Kunci & Pengecekan Unit Siap Huni Lengkap dengan Meja Dapur',
    excerpt:
      'Kebahagiaan penghuni baru saat menerima kunci rumah disertai pemeriksaan kelistrikan, aliran air bersih, serta kelengkapan dapur siap pakai.',
    content:
      'Momen serah terima kunci menjadi penanda dimulainya kehidupan baru bagi keluarga penghuni Bumi Indah Lestari 2. Sebelum berita acara ditandatangani, tim pengawas bersama pemilik melakukan pengecekan menyeluruh mulai dari instalasi listrik 1300 VA, kran air bersih, hingga kerapatan jendela.\n\nSalah satu keunggulan yang paling diapresiasi penghuni pada unit promo adalah area belakang yang sudah dilengkapi meja dapur keramik dan bak cuci piring sehingga lebih hemat biaya renovasi awal.\n\nLingkungan klaster yang tenang, asri, dan dekat dengan jalur angkot serta kawasan pendidikan IPB Dramaga membuat para penghuni baru antusias segera menempati rumahnya.',
    date: '2026-11-24',
    readTime: '4 mnt baca',
    location: 'Area Hunian Blok A',
    author: 'Tim Customer Care',
    image_url: '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
    gallery_images: [
      '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
      '/src/assets/images/kitchen_before_standard_1796268374907.jpg',
    ],
    highlights: [
      'Checklist kualitas listrik, air bersih, dan kunci bersama pemilik',
      'Area dapur rapi siap dimanfaatkan keluarga muda',
      'Dekat fasilitas pendidikan, pasar tradisional, & akses transportasi',
    ],
    featured: false,
    createdAt: '2026-11-24T14:00:00.000Z',
  },
  {
    id: 'art-4',
    category: 'Event & Survei',
    title: 'Open House Akhir Pekan & Konsultasi Gratis Simulasi Cicilan KPR',
    excerpt:
      'Antusiasme pengunjung mengikuti tur rumah contoh Tipe Delima dan Edelweiss Kios sembari konsultasi langsung kelayakan berkas KPR di lokasi proyek.',
    content:
      'Program Open House Akhir Pekan di Bumi Indah Lestari 2 ramai dikunjungi keluarga muda dan pelaku usaha lokal yang ingin melihat langsung unit contoh Tipe 30/60 Delima maupun Tipe Komersil Edelweiss Kios.\n\nPengunjung diajak berkeliling melihat tata ruang 2 kamar tidur yang fungsional, ventilasi silang yang sejuk, serta potensi area usaha di bagian depan klaster yang menghadap jalur utama warga.\n\nTim marketing juga memberikan simulasi cicilan real-time sesuai penghasilan dan tenor pilihan, termasuk informasi ketersediaan unit hook serta promo booking spesial akhir tahun.',
    date: '2026-11-18',
    readTime: '3 mnt baca',
    location: 'Show Unit Bumi Indah Lestari 2',
    author: 'Tim Marketing & Konsultan',
    image_url: '/src/assets/images/house_type_36_72_1796268373990.jpg',
    gallery_images: [
      '/src/assets/images/house_type_36_72_1796268373990.jpg',
      '/FotoRumah/TipeKiosEdelweiss3D.jpeg',
      '/FotoRumah/TipeEdelweisKios.png',
    ],
    highlights: [
      'Tur langsung unit contoh Subsidi & Komersil Edelweiss Kios',
      'Gratis cek estimasi angsuran & konsultasi berkas KPR',
      'Survei lokasi tersedia setiap hari Senin s.d. Minggu',
    ],
    featured: false,
    createdAt: '2026-11-18T11:15:00.000Z',
  },
];

function ensureArticlesList(data: PropertyData): ArticleRecord[] {
  if (!Array.isArray(data.articles)) {
    data.articles = DEFAULT_ARTICLE_RECORDS.map((a) => ({
      ...a,
      gallery_images: [...a.gallery_images],
      highlights: [...a.highlights],
    }));
  }
  return data.articles;
}

function normalizeUploadSlash(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  return /^uploads\//i.test(trimmed) ? `/${trimmed}` : trimmed;
}

function normalizeArticleDate(value: unknown, fallback?: string): string {
  const raw = typeof value === 'string' ? value.trim() : '';
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(raw);
  if (match) return match[1];
  if (fallback && /^\d{4}-\d{2}-\d{2}/.test(fallback)) return fallback.slice(0, 10);
  return new Date().toISOString().slice(0, 10);
}

function estimateArticleReadTime(content: string, explicit: unknown): string {
  const custom = cleanText(explicit, '', 40);
  if (custom) return custom;
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const mins = Math.max(1, Math.ceil(words / 160));
  return `${mins} mnt baca`;
}

function sanitizeArticleGallery(
  input: Record<string, unknown>,
  coverImage: string,
  previous?: ArticleRecord
): string[] {
  const sourceList = Array.isArray(input.gallery_images)
    ? input.gallery_images
    : previous?.gallery_images || [];
  const next: string[] = [];
  for (const item of sourceList) {
    const persisted = normalizeUploadSlash(persistImageField(item));
    if (persisted && !next.includes(persisted)) {
      next.push(persisted);
    }
    if (next.length >= 8) break;
  }
  if (coverImage && !next.includes(coverImage)) {
    next.unshift(coverImage);
  }
  return next.slice(0, 8);
}

function sanitizeArticleRecord(
  input: Record<string, unknown>,
  id: string,
  previous?: ArticleRecord
): ArticleRecord {
  const title = cleanText(input.title, previous?.title || 'Kegiatan Lapangan Terbaru', 200);
  const content = cleanText(
    input.content,
    previous?.content || cleanText(input.excerpt, '', 1000),
    8000
  );
  const excerptFallback = content.split(/\n+/)[0] || '';
  const excerpt = cleanText(input.excerpt, previous?.excerpt || excerptFallback, 450);

  const rawCover =
    'image_url' in input
      ? normalizeUploadSlash(persistImageField(input.image_url))
      : previous?.image_url || '';
  const image_url = rawCover || '/FotoTampilan/PerumahanModerndiLembahBerkabut.png';
  const gallery_images = sanitizeArticleGallery(input, image_url, previous);

  return {
    id,
    category: cleanText(input.category, previous?.category || 'Kegiatan & Info', 60),
    title,
    excerpt,
    content,
    date: normalizeArticleDate(input.date, previous?.date),
    readTime: estimateArticleReadTime(content, 'readTime' in input ? input.readTime : previous?.readTime),
    location: cleanText(input.location, previous?.location || 'Bumi Indah Lestari 2, Ciampea', 120),
    author: cleanText(input.author, previous?.author || 'Tim Pangestu Properti', 80),
    image_url,
    gallery_images,
    highlights: Array.isArray(input.highlights)
      ? cleanList(input.highlights)
      : previous?.highlights || [],
    featured: typeof input.featured === 'boolean' ? input.featured : Boolean(previous?.featured),
    createdAt: previous?.createdAt || new Date().toISOString(),
  };
}

function collectArticleImageUrls(article: ArticleRecord): string[] {
  const urls = [article.image_url, ...(article.gallery_images || [])]
    .map((u) => u.replace(/^\/+/, ''))
    .filter((u) => u.startsWith('uploads/prop_'));
  return Array.from(new Set(urls));
}

function cleanupUnusedPropImages(candidateUrls: string[], data: PropertyData): void {
  const referenced = new Set<string>();
  for (const h of data.house_types || []) {
    for (const u of [h.image_url, h.before_image_url, h.after_image_url]) {
      if (u) referenced.add(u.replace(/^\/+/, ''));
    }
  }
  for (const v of data.videos || []) {
    if (v.fallbackImage) referenced.add(v.fallbackImage.replace(/^\/+/, ''));
  }
  for (const a of data.articles || []) {
    for (const u of [a.image_url, ...(a.gallery_images || [])]) {
      if (u) referenced.add(u.replace(/^\/+/, ''));
    }
  }

  for (const normalized of candidateUrls) {
    if (!normalized.startsWith('uploads/prop_') || referenced.has(normalized)) continue;
    const targetPath = path.resolve(UPLOADS_DIR, normalized.slice('uploads/'.length));
    if (targetPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(targetPath)) {
      try {
        fs.unlinkSync(targetPath);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

function cleanText(value: unknown, fallback = '', maxLen = 600): string {
  const text = typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
  return (text || fallback).slice(0, maxLen);
}

function cleanList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, '', 300))
    .filter((item) => item.length > 0)
    .slice(0, 40);
}

function cleanInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/**
 * Converts uploaded base64 images into real files under /uploads (keeps data.json small and fast),
 * and only keeps URLs that are safe to render.
 */
function persistImageField(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return '';

  const header = DATA_IMAGE_HEADER_RE.exec(raw);
  if (header) {
    const buf = Buffer.from(raw.slice(header[0].length), 'base64');
    if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) {
      throw new Error('Ukuran gambar tidak valid (maksimal 8 MB per foto).');
    }
    const ext = header[1].toLowerCase().replace('jpeg', 'jpg');
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const fileName = `prop_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const destPath = path.resolve(UPLOADS_DIR, fileName);
    if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
      throw new Error('Jalur berkas unggahan tidak diizinkan.');
    }
    fs.writeFileSync(destPath, buf);
    return `uploads/${fileName}`;
  }

  return /^(https?:\/\/|\/|uploads\/|src\/assets\/)/i.test(raw) ? raw : '';
}

function imageOrPrevious(input: Record<string, unknown>, key: string, previous?: string): string {
  // Missing key keeps the stored image; an explicit empty value clears it.
  return key in input ? persistImageField(input[key]) : previous || '';
}

function sanitizeHouseType(input: Record<string, unknown>, id: string, previous?: HouseTypeRecord): HouseTypeRecord {
  return {
    id,
    name: cleanText(input.name, previous?.name || 'Tipe Baru', 120),
    category: cleanText(input.category, previous?.category || 'KPR Subsidi FLPP', 120),
    tagline: cleanText(input.tagline, previous?.tagline || '', 400),
    building_area: cleanText(input.building_area, previous?.building_area || '30 mÂ²', 40),
    land_area: cleanText(input.land_area, previous?.land_area || '60 mÂ²', 40),
    dimensions: cleanText(input.dimensions, previous?.dimensions || '6m Ã— 10m', 60),
    bedrooms: cleanInt(input.bedrooms, previous?.bedrooms ?? 2, 0, 20),
    bathrooms: cleanInt(input.bathrooms, previous?.bathrooms ?? 1, 0, 20),
    image_url: imageOrPrevious(input, 'image_url', previous?.image_url),
    before_image_url: imageOrPrevious(input, 'before_image_url', previous?.before_image_url),
    after_image_url: imageOrPrevious(input, 'after_image_url', previous?.after_image_url),
    before_caption: cleanText(input.before_caption, previous?.before_caption || '', 400),
    after_caption: cleanText(input.after_caption, previous?.after_caption || '', 400),
    specs: Array.isArray(input.specs) ? cleanList(input.specs) : previous?.specs || [],
    benefits: Array.isArray(input.benefits) ? cleanList(input.benefits) : previous?.benefits || [],
  };
}

function normalizeUnitStatus(value: unknown): UnitRecord['status'] {
  return value === 'Booked' || value === 'Sold' ? value : 'Available';
}

function sanitizeUnit(input: Record<string, unknown>, id: string, data: PropertyData, previous?: UnitRecord): UnitRecord {
  const houseTypeId = cleanText(input.house_type_id, previous?.house_type_id || '', 80);
  const matchedHouse = data.house_types.find((h) => h.id === houseTypeId);
  const block = cleanText(input.block, previous?.block || 'Blok A', 60);
  const unitType = cleanText(
    input.unit_type,
    previous?.unit_type || (block.toUpperCase() === 'KIOS' || houseTypeId.toLowerCase().includes('kios') || houseTypeId.toLowerCase().includes('edelweiss') ? 'KIOS' : 'DELIMA'),
    40
  );
  return {
    id,
    block,
    number: cleanText(input.number, previous?.number || '', 30),
    house_type_id: houseTypeId,
    house_type_name: matchedHouse ? matchedHouse.name : cleanText(input.house_type_name, previous?.house_type_name || '', 120),
    ...(unitType ? { unit_type: unitType } : {}),
    dimensions: cleanText(input.dimensions, previous?.dimensions || matchedHouse?.dimensions || '', 60),
    position: cleanText(input.position, previous?.position || '', 200),
    status: normalizeUnitStatus(input.status ?? previous?.status),
  };
}

function apiFail(res: Response, status: number, error: string): void {
  res.status(status).json({ success: false, error });
}

function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

// Admin & public pages must always see the latest data, never a cached copy.
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API Server is running' });
});

app.get('/data.json', (_req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    res.json(loadPropertyData());
  } catch (error) {
    console.error('Error loading data.json:', error);
    apiFail(res, 500, 'Failed to load data');
  }
});

// ---- House Types ----
app.get('/api/house-types', (_req, res) => {
  try {
    res.json({ success: true, data: loadPropertyData().house_types });
  } catch (error) {
    console.error('Error loading house types:', error);
    apiFail(res, 500, 'Failed to load house types');
  }
});

app.post('/api/house-types', (req, res) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const data = loadPropertyData();
    const id = cleanText(body.id, `type-${Date.now()}`, 80);

    if (!HOUSE_TYPE_ID_RE.test(id) || !cleanText(body.name)) {
      apiFail(res, 400, 'Name and a valid ID are required');
      return;
    }
    if (data.house_types.some((ht) => ht.id === id)) {
      apiFail(res, 409, 'House type with this ID already exists');
      return;
    }

    const record = sanitizeHouseType(body, id);
    data.house_types.push(record);
    savePropertyData(data);
    res.json({ success: true, data: record });
  } catch (error) {
    console.error('Error creating house type:', error);
    apiFail(res, 500, apiErrorMessage(error, 'Failed to create house type'));
  }
});

app.put('/api/house-types/:id', (req, res) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const data = loadPropertyData();
    const houseTypeId = req.params.id;
    const index = data.house_types.findIndex((ht) => ht.id === houseTypeId);

    if (index === -1) {
      apiFail(res, 404, 'House type not found');
      return;
    }

    const record = sanitizeHouseType(body, houseTypeId, data.house_types[index]);
    data.house_types[index] = record;

    // Keep every unit that uses this type in sync with the new name.
    for (const unit of data.units) {
      if (unit.house_type_id === houseTypeId) {
        unit.house_type_name = record.name;
      }
    }

    savePropertyData(data);
    res.json({ success: true, data: record });
  } catch (error) {
    console.error('Error updating house type:', error);
    apiFail(res, 500, apiErrorMessage(error, 'Failed to update house type'));
  }
});

app.delete('/api/house-types/:id', (req, res) => {
  try {
    const data = loadPropertyData();
    const index = data.house_types.findIndex((ht) => ht.id === req.params.id);

    if (index === -1) {
      apiFail(res, 404, 'House type not found');
      return;
    }
    if (data.house_types.length <= 1) {
      apiFail(res, 400, 'Minimal harus tersisa 1 tipe rumah aktif.');
      return;
    }

    const deleted = data.house_types.splice(index, 1)[0];
    savePropertyData(data);
    res.json({ success: true, data: deleted });
  } catch (error) {
    console.error('Error deleting house type:', error);
    apiFail(res, 500, 'Failed to delete house type');
  }
});

// ---- Units ----
app.get('/api/units', (_req, res) => {
  try {
    res.json({ success: true, data: loadPropertyData().units });
  } catch (error) {
    console.error('Error loading units:', error);
    apiFail(res, 500, 'Failed to load units');
  }
});

app.post('/api/units', (req, res) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const data = loadPropertyData();
    const id = cleanText(body.id, `unit-${Date.now()}`, 80);

    if (!HOUSE_TYPE_ID_RE.test(id) || !cleanText(body.block) || !cleanText(body.number)) {
      apiFail(res, 400, 'Block, number, and a valid ID are required');
      return;
    }
    if (data.units.some((u) => u.id === id)) {
      apiFail(res, 409, 'Unit with this ID already exists');
      return;
    }

    const record = sanitizeUnit(body, id, data);
    data.units.push(record);
    savePropertyData(data);
    res.json({ success: true, data: record });
  } catch (error) {
    console.error('Error creating unit:', error);
    apiFail(res, 500, 'Failed to create unit');
  }
});

app.put('/api/units/:id', (req, res) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const data = loadPropertyData();
    const index = data.units.findIndex((u) => u.id === req.params.id);

    if (index === -1) {
      apiFail(res, 404, 'Unit not found');
      return;
    }

    const oldUnit = { ...data.units[index] };
    const record = sanitizeUnit(body, req.params.id, data, data.units[index]);
    data.units[index] = record;
    savePropertyData(data);
    
    console.log('[DEBUG] Unit updated:', record.number, 'Old status:', oldUnit.status, 'New status:', record.status);
    
    // Log activity if status changed
    const changes: string[] = [];
    if (oldUnit.status !== record.status) {
      changes.push(`Status: ${oldUnit.status} → ${record.status}`);
    }
    if (oldUnit.house_type_name !== record.house_type_name) {
      changes.push(`Tipe: ${oldUnit.house_type_name} → ${record.house_type_name}`);
    }
    
    if (changes.length > 0) {
      console.log('[DEBUG] Logging activity with changes:', changes);
      logActivity(
        'unit_update',
        `Unit ${record.number} (${record.block}) diperbarui`,
        {
          unitNumber: record.number,
          block: record.block,
          houseType: record.house_type_name,
          oldStatus: oldUnit.status,
          newStatus: record.status,
          changes
        }
      );
    } else {
      console.log('[DEBUG] No changes detected, skipping activity log');
    }
    
    res.json({ success: true, data: record });
  } catch (error) {
    console.error('Error updating unit:', error);
    apiFail(res, 500, 'Failed to update unit');
  }
});

app.delete('/api/units/:id', (req, res) => {
  try {
    const data = loadPropertyData();
    const index = data.units.findIndex((u) => u.id === req.params.id);

    if (index === -1) {
      apiFail(res, 404, 'Unit not found');
      return;
    }

    const deleted = data.units.splice(index, 1)[0];
    savePropertyData(data);
    res.json({ success: true, data: deleted });
  } catch (error) {
    console.error('Error deleting unit:', error);
    apiFail(res, 500, 'Failed to delete unit');
  }
});

// ---- Videos ----
app.get('/api/videos', (_req, res) => {
  try {
    const data = loadPropertyData();
    res.json({ success: true, data: ensureVideosList(data) });
  } catch (error) {
    console.error('Error loading videos:', error);
    apiFail(res, 500, 'Failed to load videos');
  }
});

app.post('/api/videos/upload', async (req, res) => {
  try {
    const uploaded = await parseMultipartVideoUpload(req);
    if (uploaded.data.length === 0 || uploaded.data.length > MAX_VIDEO_UPLOAD_BYTES) {
      apiFail(res, 413, 'Ukuran video harus antara 1 byte hingga 100 MB.');
      return;
    }
    const ext = detectVideoExtension(uploaded.data, uploaded.filename, uploaded.contentType);
    if (!ext) {
      apiFail(res, 400, 'Format video harus MP4, WebM, MOV, M4V, atau OGG yang valid.');
      return;
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const fileName = `vid_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const destPath = path.resolve(UPLOADS_DIR, fileName);
    if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
      apiFail(res, 400, 'Jalur unggahan video tidak diizinkan.');
      return;
    }
    fs.writeFileSync(destPath, uploaded.data);
    res.json({
      success: true,
      data: {
        url: `/uploads/${fileName}`,
        filename: uploaded.filename,
        size: uploaded.data.length,
      },
    });
  } catch (error) {
    console.error('Error uploading video:', error);
    const status =
      typeof error === 'object' && error !== null && 'status' in error && typeof (error as { status: unknown }).status === 'number'
        ? (error as { status: number }).status
        : 400;
    apiFail(res, status, apiErrorMessage(error, 'Gagal mengunggah video.'));
  }
});

app.post('/api/videos', (req, res) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const data = loadPropertyData();
    const videos = ensureVideosList(data);
    const id = cleanText(body.id, `vid-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`, 80);

    if (!HOUSE_TYPE_ID_RE.test(id) || !cleanText(body.title)) {
      apiFail(res, 400, 'Judul video dan ID yang valid wajib diisi.');
      return;
    }
    if (videos.some((v) => v.id === id)) {
      apiFail(res, 409, 'Video card dengan ID ini sudah ada.');
      return;
    }

    const record = sanitizeVideoRecord(body, id);
    videos.push(record);
    savePropertyData(data);
    logActivity('video_create', `Video baru "${record.title}" ditambahkan`, {
      videoId: record.id,
      title: record.title,
      category: record.categoryLabel,
    });
    res.json({ success: true, data: record });
  } catch (error) {
    console.error('Error creating video card:', error);
    apiFail(res, 500, apiErrorMessage(error, 'Gagal menambahkan card video.'));
  }
});

app.put('/api/videos/:id', (req, res) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const data = loadPropertyData();
    const videos = ensureVideosList(data);
    const index = videos.findIndex((v) => v.id === req.params.id);

    if (index === -1) {
      apiFail(res, 404, 'Card video tidak ditemukan.');
      return;
    }

    const prevVideoUrl = videos[index].video_url;
    const record = sanitizeVideoRecord(body, req.params.id, videos[index]);
    videos[index] = record;
    savePropertyData(data);
    if (prevVideoUrl && prevVideoUrl !== record.video_url) {
      cleanupUploadedVideoIfUnused(prevVideoUrl, data);
    }
    logActivity('video_update', `Video "${record.title}" diperbarui`, {
      videoId: record.id,
      title: record.title,
      category: record.categoryLabel,
    });
    res.json({ success: true, data: record });
  } catch (error) {
    console.error('Error updating video card:', error);
    apiFail(res, 500, apiErrorMessage(error, 'Gagal memperbarui card video.'));
  }
});

app.delete('/api/videos/:id', (req, res) => {
  try {
    const data = loadPropertyData();
    const videos = ensureVideosList(data);
    const index = videos.findIndex((v) => v.id === req.params.id);

    if (index === -1) {
      apiFail(res, 404, 'Card video tidak ditemukan.');
      return;
    }

    const deleted = videos.splice(index, 1)[0];
    savePropertyData(data);
    cleanupUploadedVideoIfUnused(deleted.video_url, data);
    logActivity('video_delete', `Video "${deleted.title}" dihapus`, {
      videoId: deleted.id,
      title: deleted.title,
    });
    res.json({ success: true, data: deleted });
  } catch (error) {
    console.error('Error deleting video card:', error);
    apiFail(res, 500, 'Gagal menghapus card video.');
  }
});

// Articles & Activities API
app.get('/api/articles', (_req, res) => {
  try {
    const data = loadPropertyData();
    const articles = ensureArticlesList(data);
    res.json({ success: true, data: articles });
  } catch (error) {
    console.error('Error fetching articles:', error);
    apiFail(res, 500, 'Gagal mengambil data artikel kegiatan.');
  }
});

app.post('/api/articles', (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const rawTitle = cleanText(body.title, '', 200);
    if (!rawTitle) {
      apiFail(res, 400, 'Judul artikel kegiatan wajib diisi.');
      return;
    }

    const data = loadPropertyData();
    const articles = ensureArticlesList(data);

    let id = typeof body.id === 'string' && HOUSE_TYPE_ID_RE.test(body.id.trim())
      ? body.id.trim()
      : `art-${Date.now().toString(36)}`;
    while (articles.some((a) => a.id === id)) {
      id = `art-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const article = sanitizeArticleRecord(body, id);
    articles.unshift(article);
    savePropertyData(data);

    logActivity('article_create', `Artikel "${article.title}" dipublikasikan (${article.category})`, {
      articleId: article.id,
      title: article.title,
      category: article.category,
    });

    res.status(201).json({ success: true, data: article });
  } catch (error) {
    console.error('Error creating article:', error);
    apiFail(res, 400, apiErrorMessage(error, 'Gagal menambahkan artikel kegiatan.'));
  }
});

app.put('/api/articles/:id', (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const data = loadPropertyData();
    const articles = ensureArticlesList(data);
    const index = articles.findIndex((a) => a.id === req.params.id);

    if (index === -1) {
      apiFail(res, 404, 'Artikel kegiatan tidak ditemukan.');
      return;
    }

    const previous = articles[index];
    const oldUrls = collectArticleImageUrls(previous);
    const updated = sanitizeArticleRecord(body, previous.id, previous);

    articles[index] = updated;
    savePropertyData(data);
    cleanupUnusedPropImages(oldUrls, data);

    logActivity('article_update', `Artikel "${updated.title}" diperbarui`, {
      articleId: updated.id,
      title: updated.title,
      category: updated.category,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating article:', error);
    apiFail(res, 400, apiErrorMessage(error, 'Gagal memperbarui artikel kegiatan.'));
  }
});

app.delete('/api/articles/:id', (req, res) => {
  try {
    const data = loadPropertyData();
    const articles = ensureArticlesList(data);
    const index = articles.findIndex((a) => a.id === req.params.id);

    if (index === -1) {
      apiFail(res, 404, 'Artikel kegiatan tidak ditemukan.');
      return;
    }

    const deleted = articles.splice(index, 1)[0];
    const deletedUrls = collectArticleImageUrls(deleted);
    savePropertyData(data);
    cleanupUnusedPropImages(deletedUrls, data);

    logActivity('article_delete', `Artikel "${deleted.title}" dihapus`, {
      articleId: deleted.id,
      title: deleted.title,
    });

    res.json({ success: true, data: deleted });
  } catch (error) {
    console.error('Error deleting article:', error);
    apiFail(res, 500, 'Gagal menghapus artikel kegiatan.');
  }
});

// Activity Logs API
app.get('/api/activity-logs', (_req, res) => {
  try {
    setCorsHeaders(res);
    const logs = getRecentActivities(20);
    res.json({ success: true, data: logs });
  } catch (error) {
    console.error('Error fetching activity logs:', error);
    apiFail(res, 500, 'Failed to fetch activity logs');
  }
});

// Always answer API errors (e.g. oversized upload) as JSON so the admin UI can show a clear message.
app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const status =
    typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 500;
  apiFail(res, status, status === 413 ? 'Ukuran berkas terlalu besar.' : 'Permintaan API tidak valid.');
});

// Static native assets (CSS, Vanilla JS, images, video, uploaded photos) with caching
app.get('/style.css', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.sendFile(path.resolve(__dirname, 'style.css'));
});
app.get('/script.js', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.sendFile(path.resolve(__dirname, 'script.js'));
});
app.use('/assets', express.static(PUBLIC_ASSETS_DIR, { maxAge: '7d', etag: true }));
app.use('/src/assets', express.static(ASSETS_DIR, { maxAge: '7d', etag: true }));
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '1d', etag: true }));

// Public Landing Page (/ and /index.php)
app.get(['/', '/index.php'], (_req, res) => {
  try {
    const data = loadPropertyData();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(renderPublicHtml(data));
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal memuat data properti.');
  }
});

// Super User Admin Panel GET
app.get('/admin.php', (req, res) => {
  const { session } = getOrCreateSession(req, res);
  const authState = getAuthState();
  const data = loadPropertyData();
  const rawTab = String(req.query.tab || 'houses');
  const activeTab: 'houses' | 'units' | 'pricing' =
    rawTab === 'units' || rawTab === 'pricing' ? rawTab : 'houses';
  const editHouseId = typeof req.query.edit_house === 'string' ? req.query.edit_house : undefined;
  const editUnitId = typeof req.query.edit_unit === 'string' ? req.query.edit_unit : undefined;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(
    renderAdminHtml({
      data,
      session,
      needsFirstRunSetup: authState.needsFirstRunSetup,
      activeTab: editHouseId ? 'houses' : editUnitId ? 'units' : activeTab,
      editHouseId,
      editUnitId,
    })
  );
});

// Super User Admin Panel POST
app.post('/admin.php', async (req, res) => {
  const { sid, session: initialSession } = getOrCreateSession(req, res);
  let session = initialSession;
  let authState = getAuthState();
  const rawTab = String(req.query.tab || 'houses');
  let activeTab: 'houses' | 'units' | 'pricing' =
    rawTab === 'units' || rawTab === 'pricing' ? rawTab : 'houses';

  let flashSuccess = '';
  let flashError = '';

  try {
    if (!verifyOriginMatchesHost(req)) {
      throw new Error('Permintaan ditolak: origin tidak cocok.');
    }

    const { fields, files } = await parseRequestBody(req);
    const submittedToken = String(fields.csrf_token || '');
    const expectedBuf = Buffer.from(session.csrfToken, 'utf-8');
    const submittedBuf = Buffer.from(submittedToken, 'utf-8');
    if (expectedBuf.length !== submittedBuf.length || !crypto.timingSafeEqual(expectedBuf, submittedBuf)) {
      throw new Error('Sesi keamanan tidak valid. Silakan muat ulang halaman dan coba lagi.');
    }

    const action = String(fields.action || '');

    if (action === 'setup_admin' && authState.needsFirstRunSetup) {
      const newUser = String(fields.username || 'admin').trim();
      const newPass = String(fields.password || '');
      const confirmPass = String(fields.password_confirm || '');
      if (newUser.length < 3) throw new Error('Username minimal 3 karakter.');
      if (newPass.length < 8) throw new Error('Kata sandi Super User minimal 8 karakter.');
      if (newPass !== confirmPass) throw new Error('Konfirmasi kata sandi tidak cocok.');

      const authRecord = {
        username: newUser,
        password_hash: hashPasswordScrypt(newPass),
        created_at: new Date().toISOString(),
      };
      fs.writeFileSync(AUTH_FILE, JSON.stringify(authRecord, null, 2), { mode: 0o600 });
      session = rotateSession(req, res, sid, newUser);
      authState = getAuthState();
      flashSuccess = 'Akun Super User berhasil dibuat dan Anda telah masuk.';
    } else if (action === 'login' && !authState.needsFirstRunSetup) {
      const inputUser = String(fields.username || '').trim();
      const inputPass = String(fields.password || '');
      let valid = false;

      if (authState.envPass) {
        const uMatch = inputUser === authState.envUser;
        const pBufA = Buffer.from(inputPass, 'utf-8');
        const pBufB = Buffer.from(authState.envPass, 'utf-8');
        valid = uMatch && pBufA.length === pBufB.length && crypto.timingSafeEqual(pBufA, pBufB);
      } else if (authState.savedAuth) {
        valid =
          inputUser === authState.savedAuth.username &&
          verifyPasswordScrypt(inputPass, authState.savedAuth.password_hash);
      }

      if (!valid) {
        throw new Error('Username atau kata sandi tidak sesuai.');
      }
      session = rotateSession(req, res, sid, inputUser);
      flashSuccess = 'Selamat datang kembali di Super User Admin Panel.';
    } else if (action === 'logout') {
      sessionStore.delete(sid);
      res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Max-Age=0`);
      res.redirect('/admin.php');
      return;
    } else if (session.isSuperAdmin) {
      const data = loadPropertyData();

      if (action === 'save_house') {
        activeTab = 'houses';
        const houseId = String(fields.house_id || '').trim();
        const name = String(fields.name || '').trim();
        if (!name) throw new Error('Nama tipe rumah wajib diisi.');

        const uploadedMain = saveUploadedImage(files.image_file);
        const specsLines = String(fields.specs || '')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        const benefitLines = String(fields.benefits || '')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);

        const existingIdx = houseId ? data.house_types.findIndex((h) => h.id === houseId) : -1;
        const existing = existingIdx >= 0 ? data.house_types[existingIdx] : null;
        const newId =
          existingIdx >= 0
            ? houseId
            : 'type-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + crypto.randomBytes(2).toString('hex');

        const record = {
          id: newId,
          name,
          category: String(fields.category || 'KPR Subsidi FLPP').trim(),
          tagline: String(fields.tagline || '').trim(),
          building_area: String(fields.building_area || '30 mÂ²').trim(),
          land_area: String(fields.land_area || '60 mÂ²').trim(),
          dimensions: String(fields.dimensions || '6m Ã— 10m').trim(),
          bedrooms: Math.max(1, Number(fields.bedrooms) || 2),
          bathrooms: Math.max(1, Number(fields.bathrooms) || 1),
          image_url:
            uploadedMain ||
            safeAssetUrl(fields.image_url || '') ||
            (existing ? existing.image_url : '/src/assets/images/house_type_30_60_1796268373465.jpg'),
          before_image_url:
            safeAssetUrl(fields.before_image_url || '') ||
            (existing ? existing.before_image_url : '/src/assets/images/kitchen_before_standard_1796268374907.jpg'),
          after_image_url:
            safeAssetUrl(fields.after_image_url || '') ||
            (existing ? existing.after_image_url : '/src/assets/images/kitchen_after_ready_1796268375041.jpg'),
          before_caption: String(fields.before_caption || '').trim(),
          after_caption: String(fields.after_caption || '').trim(),
          specs: specsLines,
          benefits: benefitLines,
        };

        if (existingIdx >= 0) {
          data.house_types[existingIdx] = record;
          flashSuccess = `Tipe rumah "${name}" berhasil diperbarui.`;
        } else {
          data.house_types.push(record);
          flashSuccess = `Tipe rumah baru "${name}" berhasil ditambahkan.`;
        }
        savePropertyData(data);
      } else if (action === 'delete_house') {
        activeTab = 'houses';
        const deleteId = String(fields.house_id || '').trim();
        if (data.house_types.length <= 1) {
          throw new Error('Minimal harus tersisa 1 tipe rumah aktif.');
        }
        data.house_types = data.house_types.filter((h) => h.id !== deleteId);
        savePropertyData(data);
        flashSuccess = 'Tipe rumah berhasil dihapus.';
      } else if (action === 'save_unit') {
        activeTab = 'units';
        const unitId = String(fields.unit_id || '').trim();
        const block = String(fields.block || 'Blok A').trim();
        const number = String(fields.number || '').trim();
        if (!number) throw new Error('Nomor kavling wajib diisi (contoh: A-06).');
        const houseTypeId = String(fields.house_type_id || '').trim();
        const statusRaw = String(fields.status || 'Available');
        const status: 'Available' | 'Booked' | 'Sold' =
          statusRaw === 'Booked' || statusRaw === 'Sold' ? statusRaw : 'Available';

        const matchedHouse = data.house_types.find((h) => h.id === houseTypeId);
        const houseTypeName = matchedHouse ? matchedHouse.name : 'Tipe 30/60 Subsidi Siap Huni';
        const existingIdx = unitId ? data.units.findIndex((u) => u.id === unitId) : -1;

        const record = {
          id:
            existingIdx >= 0
              ? unitId
              : 'unit-' + number.toLowerCase().replace(/[^a-z0-9]+/g, '') + '-' + crypto.randomBytes(2).toString('hex'),
          block,
          number,
          house_type_id: houseTypeId,
          house_type_name: houseTypeName,
          dimensions: String(fields.dimensions || '6m Ã— 10m').trim(),
          position: String(fields.position || 'Jalan Utama 6m').trim(),
          status,
        };

        if (existingIdx >= 0) {
          data.units[existingIdx] = record;
          flashSuccess = `Kavling ${number} berhasil diperbarui.`;
        } else {
          data.units.push(record);
          flashSuccess = `Kavling baru ${number} (${block}) berhasil ditambahkan.`;
        }
        savePropertyData(data);
      } else if (action === 'toggle_unit_status') {
        activeTab = 'units';
        const unitId = String(fields.unit_id || '').trim();
        const statusRaw = String(fields.status || 'Available');
        if (statusRaw !== 'Available' && statusRaw !== 'Booked' && statusRaw !== 'Sold') {
          throw new Error('Status kavling tidak valid.');
        }
        const target = data.units.find((u) => u.id === unitId);
        if (target) {
          target.status = statusRaw;
          savePropertyData(data);
          flashSuccess = `Status kavling ${target.number} diubah menjadi ${statusRaw}.`;
        }
      } else if (action === 'delete_unit') {
        activeTab = 'units';
        const deleteId = String(fields.unit_id || '').trim();
        data.units = data.units.filter((u) => u.id !== deleteId);
        savePropertyData(data);
        flashSuccess = 'Kavling berhasil dihapus dari siteplan.';
      } else if (action === 'save_pricing_promo') {
        activeTab = 'pricing';
        data.project.name = String(fields.project_name || data.project.name).trim();
        data.project.short_name = String(fields.short_name || data.project.short_name).trim();
        data.project.tagline = String(fields.tagline || data.project.tagline).trim();
        data.project.hero_subtitle = String(fields.hero_subtitle || data.project.hero_subtitle).trim();
        data.project.location = String(fields.location || data.project.location).trim();
        data.project.maps_query = data.project.location;
        data.project.whatsapp_number = String(fields.whatsapp_number || data.project.whatsapp_number).replace(
          /[^0-9]/g,
          ''
        );
        data.project.sales_name = String(fields.sales_name || data.project.sales_name).trim();
        data.project.office_hours = String(fields.office_hours || data.project.office_hours).trim();

        data.pricing.booking_fee = Math.max(0, Number(fields.booking_fee) || 0);
        data.pricing.dp_amount = Math.max(0, Number(fields.dp_amount) || 0);
        data.pricing.quality_upgrade_fee = Math.max(0, Number(fields.quality_upgrade_fee) || 0);
        data.pricing.quality_upgrade_note = String(fields.quality_upgrade_note || '').trim();
        data.pricing.quality_upgrade_items = String(fields.quality_upgrade_items || '')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        data.pricing.installment_max_months = Math.max(1, Math.min(24, Number(fields.installment_max_months) || 6));
        data.pricing.subsidi_ceiling_price = Math.max(50000000, Number(fields.subsidi_ceiling_price) || 185000000);
        data.pricing.kpr_interest_rate = Math.max(1, Math.min(20, Number(fields.kpr_interest_rate) || 5));

        savePropertyData(data);
        flashSuccess = 'Pengaturan biaya, promo, dan kontak WhatsApp berhasil disimpan.';
      }
    } else {
      throw new Error('Silakan masuk sebagai Super User terlebih dahulu.');
    }
  } catch (err) {
    flashError = err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses permintaan.';
  }

  const freshData = loadPropertyData();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(
    renderAdminHtml({
      data: freshData,
      session,
      needsFirstRunSetup: authState.needsFirstRunSetup,
      activeTab,
      flashSuccess,
      flashError,
    })
  );
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, '0.0.0.0', () => {
  console.log('\nðŸš€ PANGESTU PROPERTY Server Ready!\n');
  console.log(`   Customer Website: http://localhost:${PORT}/`);
  console.log(`   Admin Panel:      http://localhost:${PORT}/admin`);
  console.log(`\n   Press Ctrl+C to stop\n`);
});
