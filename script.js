/**
 * Perumahan Subsidi Bumi Indah Lestari 2 — Vanilla JavaScript Engine
 * Pure ES6 Vanilla JS (zero frameworks, zero dependencies).
 * Also exposes pure calculation helpers for Node unit testing when loaded as CommonJS/module.
 */

(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PropertyEngine = api;
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        api.bootstrapApp();
      });
    } else {
      api.bootstrapApp();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function easeOutCubic(t) {
    const inv = 1 - t;
    return 1 - inv * inv * inv;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /**
   * Creates a lightweight, finite-duration 2D Canvas interlocking brick-block entrance
   * and hover/click controller for "PANGESTU PROPERTI".
   * Automatically settles to a 0% idle static state after completion.
   */
  function createBrickTextController(opts) {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !opts) {
      return null;
    }

    const stageEl = opts.stageEl || null;
    const canvasEl = opts.canvasEl || null;
    const headingEl = opts.headingEl || null;
    const phrase = typeof opts.text === 'string' && opts.text.trim() ? opts.text.trim() : 'PANGESTU PROPERTI';
    const entranceMs = Math.max(1600, Math.min(2400, Number(opts.durationMs) || 2200));
    const reassembleMs = 1300;

    if (!stageEl || !canvasEl || typeof canvasEl.getContext !== 'function') {
      return null;
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      stageEl.classList.remove('is-brick-ready');
      return {
        replay: function () {},
        destroy: function () {},
      };
    }

    const ctx = canvasEl.getContext('2d');
    const maskCanvas = document.createElement('canvas');
    const maskCtx = typeof maskCanvas.getContext === 'function' ? maskCanvas.getContext('2d') : null;
    if (!ctx || !maskCtx) {
      return null;
    }

    const BRICK_TINTS = ['#FFFFFF', '#E2E8F0', '#F5EFE6', '#D1FAE5'];
    const FONT_STACK = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

    let dpr = 1;
    let logicalW = 0;
    let logicalH = 0;
    let lastStageW = 0;
    let fontSize = 64;
    let trackingPx = 8;
    let lineLayouts = [];
    let bricks = [];
    let peakZoomScale = 1.14;
    let rafId = null;
    let isAnimating = false;
    let hoveredIdx = -1;
    let destroyed = false;
    let pendingFontRebuild = false;
    let resizeTimer = null;
    let resizeObserver = null;
    const onReady = typeof opts.onReady === 'function' ? opts.onReady : null;

    function measureTrackedLine(targetCtx, lineText, tracking) {
      let total = 0;
      for (let i = 0; i < lineText.length; i++) {
        total += targetCtx.measureText(lineText[i]).width;
        if (i < lineText.length - 1) {
          total += tracking;
        }
      }
      return total;
    }

    function drawTrackedText(targetCtx, lines, tracking, sizePx) {
      targetCtx.font = '800 ' + sizePx + 'px ' + FONT_STACK;
      targetCtx.textBaseline = 'middle';
      targetCtx.textAlign = 'left';

      for (let l = 0; l < lines.length; l++) {
        const line = lines[l];
        let cursorX = line.x;
        for (let i = 0; i < line.text.length; i++) {
          const ch = line.text[i];
          targetCtx.fillText(ch, cursorX, line.y);
          cursorX += targetCtx.measureText(ch).width + tracking;
        }
      }
    }

    function computeLayout(stageWidth) {
      logicalW = Math.max(280, Math.min(1180, Math.round(stageWidth)));
      const padX = logicalW >= 640 ? 44 : 22;
      const padY = 24;
      const maxTextW = Math.max(200, logicalW - padX * 2);

      const words = phrase.split(/\s+/);
      const useTwoLines = logicalW < 640 && words.length >= 2;
      const rawLines = useTwoLines ? [words[0], words.slice(1).join(' ')] : [phrase];

      let baseSize = useTwoLines
        ? clamp(Math.round(logicalW * 0.115), 28, 48)
        : clamp(Math.round(logicalW * 0.066), 34, 72);
      let baseTracking = useTwoLines
        ? Math.max(2, Math.round(baseSize * 0.1))
        : Math.max(3, Math.round(baseSize * (logicalW >= 960 ? 0.15 : 0.09)));

      ctx.font = '800 ' + baseSize + 'px ' + FONT_STACK;
      let widest = 0;
      for (let i = 0; i < rawLines.length; i++) {
        const w = measureTrackedLine(ctx, rawLines[i], baseTracking);
        if (w > widest) widest = w;
      }

      if (widest > maxTextW && widest > 0) {
        const scale = maxTextW / widest;
        baseSize = Math.max(20, Math.floor(baseSize * scale));
        baseTracking = Math.max(1.5, baseTracking * scale);
      }

      fontSize = baseSize;
      trackingPx = baseTracking;

      const lineHeight = Math.round(fontSize * 1.18);
      const totalTextH = rawLines.length * lineHeight;
      logicalH = Math.max(88, totalTextH + padY * 2);

      ctx.font = '800 ' + fontSize + 'px ' + FONT_STACK;
      lineLayouts = [];
      let minX = logicalW;
      let maxX = 0;
      const topY = (logicalH - totalTextH) / 2;

      for (let l = 0; l < rawLines.length; l++) {
        const lineStr = rawLines[l];
        const lineW = measureTrackedLine(ctx, lineStr, trackingPx);
        const startX = (logicalW - lineW) / 2;
        const centerY = topY + l * lineHeight + lineHeight / 2;
        if (startX < minX) minX = startX;
        if (startX + lineW > maxX) maxX = startX + lineW;
        lineLayouts.push({ text: lineStr, x: startX, y: centerY, w: lineW });
      }

      return {
        minX: clamp(Math.floor(minX - 6), 0, logicalW),
        maxX: clamp(Math.ceil(maxX + 6), 0, logicalW),
        minY: clamp(Math.floor(topY - 4), 0, logicalH),
        maxY: clamp(Math.ceil(topY + totalTextH + 4), 0, logicalH),
      };
    }

    function buildBricks() {
      const measuredW = stageEl.clientWidth || (window.innerWidth ? window.innerWidth - 32 : 960);
      lastStageW = measuredW;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      const bounds = computeLayout(measuredW);
      const pixelW = Math.max(1, Math.round(logicalW * dpr));
      const pixelH = Math.max(1, Math.round(logicalH * dpr));

      canvasEl.width = pixelW;
      canvasEl.height = pixelH;
      canvasEl.style.width = logicalW + 'px';
      canvasEl.style.height = logicalH + 'px';

      maskCanvas.width = pixelW;
      maskCanvas.height = pixelH;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskCtx.clearRect(0, 0, logicalW, logicalH);
      maskCtx.fillStyle = '#FFFFFF';
      drawTrackedText(maskCtx, lineLayouts, trackingPx, fontSize);

      let imgData;
      try {
        imgData = maskCtx.getImageData(0, 0, pixelW, pixelH).data;
      } catch (e) {
        return false;
      }

      const brickH = Math.max(5, Math.round(fontSize / 7.2));
      const brickW = Math.round(brickH * 2.15);
      const spanW = Math.max(1, bounds.maxX - bounds.minX);
      const spanH = Math.max(1, bounds.maxY - bounds.minY);
      const viewportW = window.innerWidth || logicalW;
      const safeScaleCeiling = (viewportW * 0.94) / Math.max(1, spanW);
      peakZoomScale = clamp(Math.min(logicalW >= 640 ? 1.16 : 1.09, safeScaleCeiling), 1.04, 1.18);
      const nextBricks = [];

      let row = 0;
      for (let rawY = bounds.minY; rawY < bounds.maxY; rawY += brickH) {
        const stagger = row % 2 === 1 ? -Math.floor(brickW * 0.5) : 0;
        let col = 0;
        for (let rawX = bounds.minX + stagger; rawX < bounds.maxX; rawX += brickW) {
          const x0 = Math.max(0, Math.round(rawX));
          const y0 = Math.max(0, Math.round(rawY));
          const x1 = Math.min(logicalW, Math.round(rawX + brickW));
          const y1 = Math.min(logicalH, Math.round(rawY + brickH));
          const w = x1 - x0;
          const h = y1 - y0;

          if (w >= 2 && h >= 2) {
            let covered = false;
            const samples = [0.2, 0.5, 0.8];
            for (let syi = 0; syi < samples.length && !covered; syi++) {
              const py = Math.min(pixelH - 1, Math.max(0, Math.round((y0 + h * samples[syi]) * dpr)));
              for (let sxi = 0; sxi < samples.length; sxi++) {
                const px = Math.min(pixelW - 1, Math.max(0, Math.round((x0 + w * samples[sxi]) * dpr)));
                const alpha = imgData[(py * pixelW + px) * 4 + 3];
                if (alpha > 20) {
                  covered = true;
                  break;
                }
              }
            }

            if (covered) {
              const hash = ((row * 31 + col * 17 + 7) % 13) / 12;
              const normX = clamp((x0 - bounds.minX) / spanW, 0, 1);
              const normY = clamp(1 - (y0 - bounds.minY) / spanH, 0, 1);
              const dir = (row + col) % 2 === 0 ? -1 : 1;

              const sx = Math.max(0, Math.round(x0 * dpr));
              const sy = Math.max(0, Math.round(y0 * dpr));
              const sw = Math.min(pixelW - sx, Math.max(1, Math.round(w * dpr)));
              const sh = Math.min(pixelH - sy, Math.max(1, Math.round(h * dpr)));

              const depthPlane = (row + col) % 2 === 0 ? 1.48 : 0.48;

              nextBricks.push({
                x: x0,
                y: y0,
                w: w,
                h: h,
                sx: sx,
                sy: sy,
                sw: sw,
                sh: sh,
                row: row,
                col: col,
                delay: normX * 0.28 + normY * 0.18 + hash * 0.08,
                span: 0.34,
                startDx: dir * (18 + hash * 28),
                startDy: -(18 + hash * 26),
                startScale: depthPlane,
                pulseDx: dir * (10 + hash * 14),
                pulseDy: -(10 + hash * 16),
                tint: BRICK_TINTS[(row * 3 + col) % BRICK_TINTS.length],
              });
            }
          }
          col++;
        }
        row++;
      }

      bricks = nextBricks;
      return bricks.length > 0;
    }

    function drawCrispFinalText(alpha) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.shadowColor = 'rgba(10, 15, 28, 0.58)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#FFFFFF';
      drawTrackedText(ctx, lineLayouts, trackingPx, fontSize);
      ctx.restore();
    }

    function drawHoverHighlight(activeIdx) {
      if (activeIdx < 0 || activeIdx >= bricks.length) return;
      const target = bricks[activeIdx];
      ctx.save();
      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        const rowDiff = Math.abs(b.row - target.row);
        if (rowDiff > 1) continue;
        const dx = Math.abs(b.x + b.w * 0.5 - (target.x + target.w * 0.5));
        if (dx > target.w * 1.25) continue;

        const isCenter = i === activeIdx;
        ctx.fillStyle = isCenter ? 'rgba(16, 185, 129, 0.24)' : 'rgba(16, 185, 129, 0.1)';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = isCenter ? 'rgba(110, 231, 183, 0.92)' : 'rgba(167, 243, 208, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x + 0.5, b.y + 0.5, Math.max(1, b.w - 1), Math.max(1, b.h - 1));
      }
      ctx.restore();
    }

    function renderStatic() {
      if (destroyed) return;
      ctx.clearRect(0, 0, logicalW, logicalH);
      drawCrispFinalText(1);
      if (hoveredIdx >= 0) {
        drawHoverHighlight(hoveredIdx);
      }
    }

    function setStageZoom(scale) {
      if (!stageEl || !stageEl.style) return;
      stageEl.style.willChange = 'transform';
      stageEl.style.transform = 'scale3d(' + scale.toFixed(4) + ', ' + scale.toFixed(4) + ', 1)';
    }

    function clearStageZoom() {
      if (!stageEl || !stageEl.style) return;
      stageEl.style.transform = '';
      stageEl.style.willChange = '';
    }

    function computeEntranceZoom(progress) {
      if (progress < 0.56) {
        const t = easeOutCubic(progress / 0.56);
        return 0.72 + (peakZoomScale - 0.72) * t;
      }
      if (progress < 0.70) {
        const t = (progress - 0.56) / 0.14;
        return peakZoomScale + Math.sin(t * Math.PI) * 0.015;
      }
      if (progress < 0.91) {
        const t = easeInOutCubic((progress - 0.70) / 0.21);
        return peakZoomScale + (0.982 - peakZoomScale) * t;
      }
      const t = easeOutCubic((progress - 0.91) / 0.09);
      return 0.982 + 0.018 * t;
    }

    function computeWaveZoom(progress) {
      const wavePeak = Math.min(peakZoomScale, 1.11);
      if (progress < 0.34) {
        const t = easeOutCubic(progress / 0.34);
        return 1 + (wavePeak - 1) * t;
      }
      if (progress < 0.78) {
        const t = easeInOutCubic((progress - 0.34) / 0.44);
        return wavePeak + (0.962 - wavePeak) * t;
      }
      const t = easeOutCubic((progress - 0.78) / 0.22);
      return 0.962 + 0.038 * t;
    }

    function drawSheenSweep(progress, startP, endP) {
      if (progress <= startP || progress >= endP || typeof ctx.createLinearGradient !== 'function') return;
      const t = (progress - startP) / (endP - startP);
      const bandW = Math.max(90, logicalW * 0.22);
      const sweepX = -bandW + (logicalW + bandW * 2) * easeInOutCubic(t);
      const alpha = Math.sin(t * Math.PI) * 0.42;
      if (alpha <= 0.01) return;

      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      const grad = ctx.createLinearGradient(sweepX - bandW * 0.5, 0, sweepX + bandW * 0.5, logicalH);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.45, 'rgba(167, 243, 208, ' + alpha.toFixed(3) + ')');
      grad.addColorStop(0.55, 'rgba(255, 255, 255, ' + Math.min(0.68, alpha * 1.45).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, logicalW, logicalH);
      ctx.restore();
    }

    function renderEntranceFrame(progress) {
      ctx.clearRect(0, 0, logicalW, logicalH);
      setStageZoom(computeEntranceZoom(progress));

      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        const localT = clamp((progress - b.delay) / b.span, 0, 1);
        if (localT <= 0) continue;

        const eased = easeOutCubic(localT);
        const bScale = b.startScale + (1 - b.startScale) * eased;
        const dw = Math.max(1, b.w * bScale);
        const dh = Math.max(1, b.h * bScale);
        const cx = b.x + b.startDx * (1 - eased) + (b.w - dw) * 0.5;
        const cy = b.y + b.startDy * (1 - eased) + (b.h - dh) * 0.5;
        const blockAlpha = Math.min(1, localT * 2.4) * (1 - smoothstep(0.52, 0.86, localT));
        const glyphAlpha = smoothstep(0.24, 0.74, localT);
        const seamAlpha = 1 - smoothstep(0.66, 0.94, localT);

        if (blockAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = blockAlpha * 0.92;
          ctx.fillStyle = b.tint;
          ctx.fillRect(cx + 0.75, cy + 0.75, Math.max(1, dw - 1.5), Math.max(1, dh - 1.5));
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.fillRect(cx + 0.75, cy + 0.75, Math.max(1, dw - 1.5), 1);
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx + 0.5, cy + 0.5, Math.max(1, dw - 1), Math.max(1, dh - 1));
          ctx.restore();
        }

        if (glyphAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = glyphAlpha;
          ctx.drawImage(maskCanvas, b.sx, b.sy, b.sw, b.sh, cx, cy, dw, dh);
          if (seamAlpha > 0.03) {
            ctx.globalAlpha = glyphAlpha * seamAlpha * 0.48;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx + 0.5, cy + 0.5, Math.max(1, dw - 1), Math.max(1, dh - 1));
          }
          ctx.restore();
        }
      }

      if (progress > 0.80) {
        drawCrispFinalText(smoothstep(0.80, 0.98, progress));
      }
      drawSheenSweep(progress, 0.54, 0.88);
    }

    function renderWaveFrame(progress, originX, originY) {
      ctx.clearRect(0, 0, logicalW, logicalH);
      setStageZoom(computeWaveZoom(progress));
      const maxDist = Math.max(1, Math.hypot(logicalW, logicalH) * 0.65);

      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        const dist = Math.hypot(b.x + b.w * 0.5 - originX, b.y + b.h * 0.5 - originY);
        const waveDelay = clamp(dist / maxDist, 0, 1) * 0.34;
        const localT = clamp((progress - waveDelay) / 0.60, 0, 1);

        let lift = 0;
        let seamAlpha = 0;
        if (localT > 0 && localT < 1) {
          lift = Math.sin(localT * Math.PI);
          seamAlpha = lift;
        }

        const bScale = 1 + lift * 0.22;
        const dw = Math.max(1, b.w * bScale);
        const dh = Math.max(1, b.h * bScale);
        const cx = b.x + b.pulseDx * lift + (b.w - dw) * 0.5;
        const cy = b.y + b.pulseDy * lift + (b.h - dh) * 0.5;

        ctx.save();
        ctx.drawImage(maskCanvas, b.sx, b.sy, b.sw, b.sh, cx, cy, dw, dh);
        if (seamAlpha > 0.03) {
          ctx.globalAlpha = seamAlpha * 0.76;
          ctx.strokeStyle = 'rgba(110, 231, 183, 0.92)';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx + 0.5, cy + 0.5, Math.max(1, dw - 1), Math.max(1, dh - 1));
        }
        ctx.restore();
      }

      if (progress > 0.84) {
        drawCrispFinalText(smoothstep(0.84, 1.0, progress));
      }
      drawSheenSweep(progress, 0.32, 0.80);
    }

    function stopRaf() {
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      rafId = null;
      isAnimating = false;
      clearStageZoom();
    }

    function startEntrance() {
      stopRaf();
      if (typeof window.requestAnimationFrame !== 'function' || bricks.length === 0) {
        renderStatic();
        return;
      }
      isAnimating = true;
      let startTs = null;

      function tick(now) {
        if (destroyed) {
          stopRaf();
          return;
        }
        if (startTs === null) startTs = now;
        const progress = clamp((now - startTs) / entranceMs, 0, 1);
        renderEntranceFrame(progress);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          stopRaf();
          if (pendingFontRebuild) {
            pendingFontRebuild = false;
            buildBricks();
          }
          renderStatic();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function triggerWave(originX, originY) {
      stopRaf();
      if (typeof window.requestAnimationFrame !== 'function' || bricks.length === 0) {
        renderStatic();
        return;
      }
      isAnimating = true;
      hoveredIdx = -1;
      let startTs = null;

      function tick(now) {
        if (destroyed) {
          stopRaf();
          return;
        }
        if (startTs === null) startTs = now;
        const progress = clamp((now - startTs) / reassembleMs, 0, 1);
        renderWaveFrame(progress, originX, originY);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          stopRaf();
          if (pendingFontRebuild) {
            pendingFontRebuild = false;
            buildBricks();
          }
          renderStatic();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function toCanvasPoint(clientX, clientY) {
      const rect = canvasEl.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        return { x: logicalW * 0.5, y: logicalH * 0.5 };
      }
      return {
        x: ((clientX - rect.left) / rect.width) * logicalW,
        y: ((clientY - rect.top) / rect.height) * logicalH,
      };
    }

    function findBrickAt(x, y) {
      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          return i;
        }
      }
      return -1;
    }

    function onPointerMove(e) {
      if (destroyed || isAnimating || e.pointerType === 'touch') return;
      const pt = toCanvasPoint(e.clientX, e.clientY);
      const nextIdx = findBrickAt(pt.x, pt.y);
      if (nextIdx !== hoveredIdx) {
        hoveredIdx = nextIdx;
        renderStatic();
      }
    }

    function onPointerLeave() {
      if (destroyed || hoveredIdx === -1) return;
      hoveredIdx = -1;
      if (!isAnimating) {
        renderStatic();
      }
    }

    function onClick(e) {
      if (destroyed) return;
      const pt = typeof e.clientX === 'number'
        ? toCanvasPoint(e.clientX, e.clientY)
        : { x: logicalW * 0.5, y: logicalH * 0.5 };
      triggerWave(pt.x, pt.y);
    }

    function onKeyDown(e) {
      if (destroyed) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerWave(logicalW * 0.5, logicalH * 0.5);
      }
    }

    function handleResize() {
      if (destroyed) return;
      const nextW = stageEl.clientWidth || (window.innerWidth ? window.innerWidth - 32 : 960);
      if (Math.abs(nextW - lastStageW) < 2) return;
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(function () {
        resizeTimer = null;
        if (destroyed) return;
        stopRaf();
        hoveredIdx = -1;
        if (buildBricks()) {
          renderStatic();
        }
      }, 120);
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'hidden' && isAnimating) {
        stopRaf();
        renderStatic();
      }
    }

    if (!buildBricks()) {
      return null;
    }

    stageEl.classList.add('is-brick-ready');
    if (onReady) {
      onReady(true);
    }
    if (headingEl) {
      headingEl.setAttribute('aria-hidden', 'false');
    }

    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerleave', onPointerLeave);
    stageEl.addEventListener('click', onClick);
    stageEl.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(handleResize);
      resizeObserver.observe(stageEl);
    } else {
      window.addEventListener('resize', handleResize, { passive: true });
    }

    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(function () {
        if (destroyed) return;
        if (isAnimating) {
          pendingFontRebuild = true;
          return;
        }
        if (buildBricks()) {
          renderStatic();
        }
      });
    }

    startEntrance();

    return {
      replay: function () {
        if (!destroyed) {
          startEntrance();
        }
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        stopRaf();
        if (resizeTimer !== null) {
          window.clearTimeout(resizeTimer);
          resizeTimer = null;
        }
        if (resizeObserver) {
          resizeObserver.disconnect();
          resizeObserver = null;
        } else {
          window.removeEventListener('resize', handleResize);
        }
        canvasEl.removeEventListener('pointermove', onPointerMove);
        canvasEl.removeEventListener('pointerleave', onPointerLeave);
        stageEl.removeEventListener('click', onClick);
        stageEl.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        stageEl.classList.remove('is-brick-ready');
        if (onReady) {
          onReady(false);
        }
      },
    };
  }

  /**
   * Formats a number into Indonesian Rupiah (e.g., 1850000 -> "Rp 1.850.000").
   */
  function formatRupiah(amount) {
    const safe = Math.max(0, Math.round(Number(amount) || 0));
    const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'Rp ' + formatted;
  }

  /**
   * Calculates transparent upfront costs and pre-Akad quality upgrade installments.
   */
  function calculateCostBreakdown(pricing, upgradeMonths) {
    const bookingFee = Math.max(0, Number(pricing && pricing.booking_fee) || 0);
    const dpAmount = Math.max(0, Number(pricing && pricing.dp_amount) || 0);
    const upgradeFee = Math.max(0, Number(pricing && pricing.quality_upgrade_fee) || 0);
    const maxMonths = Math.max(1, Number(pricing && pricing.installment_max_months) || 6);
    const months = Math.min(maxMonths, Math.max(1, Math.round(Number(upgradeMonths) || 1)));

    const totalAllIn = bookingFee + dpAmount + upgradeFee;
    const monthlyUpgradeInstallment = Math.ceil(upgradeFee / months);

    return {
      bookingFee: bookingFee,
      dpAmount: dpAmount,
      upgradeFee: upgradeFee,
      totalAllIn: totalAllIn,
      months: months,
      monthlyUpgradeInstallment: monthlyUpgradeInstallment,
    };
  }

  /**
   * Calculates fixed/flat monthly KPR Subsidi installment using standard annuity formula (5% FLPP).
   */
  function calculateKprMonthly(ceilingPrice, annualRatePercent, tenorYears) {
    const principal = Math.max(0, Number(ceilingPrice) || 0);
    const years = Math.max(1, Number(tenorYears) || 15);
    const months = years * 12;
    const annualRate = Math.max(0, Number(annualRatePercent) || 0) / 100;

    if (principal === 0) {
      return 0;
    }
    if (annualRate === 0) {
      return Math.round(principal / months);
    }

    const monthlyRate = annualRate / 12;
    const factor = Math.pow(1 + monthlyRate, months);
    const monthly = (principal * monthlyRate * factor) / (factor - 1);
    return Math.round(monthly / 100) * 100;
  }

  /**
   * Evaluates the 3-step KPR Subsidi & BI Checking readiness quiz.
   */
  function evaluateKprReadiness(answers) {
    const income = answers && answers.income ? String(answers.income) : '';
    const firstHome = answers && answers.first_home ? String(answers.first_home) : '';
    const ktpStatus = answers && answers.ktp_status ? String(answers.ktp_status) : '';
    const buyerName = answers && answers.buyer_name ? String(answers.buyer_name).trim() : '';

    const incomeOk = income === 'under_4' || income === '4_to_6' || income === '6_to_8';
    const firstHomeOk = firstHome === 'yes_first' || firstHome === 'married_check';
    const creditClean = ktpStatus === 'ready_clean' || ktpStatus === 'ready_check';

    if (incomeOk && firstHomeOk && creditClean) {
      return {
        tier: 'qualified',
        kicker: 'Hasil Screening: Peluang Disetujui Tinggi',
        title: (buyerName ? buyerName + ', Anda ' : 'Anda ') + 'Memenuhi Syarat Utama KPR Subsidi FLPP',
        description:
          'Penghasilan, status rumah pertama, dan kesiapan KTP Anda sudah sesuai ketentuan KPR Subsidi Bumi Indah Lestari 2 (DP Rp 0 & Booking Rp 1.850.000).',
        nextSteps: [
          'Kirim foto KTP Anda via WhatsApp marketing untuk pengecekan awal BI Checking (SLIK OJK) gratis.',
          'Setelah hasil BI Checking lancar, Anda bisa langsung mengunci nomor kavling pilihan.',
          'Siapkan biaya all-in Rp 16.850.000 yang dapat dicicil sebelum Akad Kredit.',
        ],
      };
    }

    if (incomeOk && firstHomeOk && ktpStatus === 'need_guidance') {
      return {
        tier: 'review_slik',
        kicker: 'Hasil Screening: Perlu Cek SLIK Awal',
        title: (buyerName ? buyerName + ', ' : '') + 'Berpeluang Lolos Setelah Cek SLIK OJK',
        description:
          'Penghasilan dan status rumah pertama sudah sesuai kriteria subsidi. Tim kami bisa bantu cek catatan SLIK/BI Checking Anda terlebih dahulu sebelum berkas masuk ke bank.',
        nextSteps: [
          'Kirim foto KTP ke WhatsApp marketing untuk pengecekan status SLIK secara rahasia.',
          'Jika ada tunggakan kecil (paylater/cicilan), tim kami bantu pandu langkah pelunasan dan surat lunas.',
          'Booking unit dilakukan setelah status BI Checking dipastikan aman.',
        ],
      };
    }

    return {
      tier: 'custom_consultation',
      kicker: 'Hasil Screening: Konsultasi Skema Pengajuan',
      title: (buyerName ? buyerName + ', ' : '') + 'Bisa Konsultasi Skema Pengajuan Bersama Tim Marketing',
      description:
        'Berdasarkan jawaban Anda, tim marketing kami dapat membantu mengecek opsi pengajuan memakai nama pasangan, skema subsidi sesuai aturan terbaru, atau unit Hook/Komersil.',
      nextSteps: [
        'Kirim foto KTP dan konsultasi singkat via WhatsApp untuk memilih skema KPR terbaik.',
        'Cek ketersediaan kavling Hook Tipe 36/72 dan promo biaya akad yang sedang berlaku.',
      ],
    };
  }

  /**
   * Builds a safe, pre-filled WhatsApp inquiry URL containing buyer context.
   */
  function buildWhatsAppUrl(params) {
    const phone = String((params && params.whatsappNumber) || '6281288994422').replace(/[^0-9]/g, '');
    const projectName = (params && params.projectName) || 'PERUMAHAN SUBSIDI BUMI INDAH LESTARI 2';
    const houseName = (params && params.houseName) || 'Tipe 30/60 Subsidi Siap Huni';
    const unitLabel = (params && params.unitLabel) || 'Belum memilih kavling spesifik';
    const upgradeMonths = Number(params && params.upgradeMonths) || 4;
    const tenorYears = Number(params && params.tenorYears) || 15;
    const buyerName = (params && params.buyerName) ? String(params.buyerName).trim() : '';
    const quizSummary = (params && params.quizSummary) ? String(params.quizSummary).trim() : '';

    const lines = [
      'Halo Tim Marketing ' + projectName + ',',
      buyerName ? 'Perkenalkan, saya ' + buyerName + '.' : 'Saya tertarik untuk mendapatkan informasi lebih lanjut.',
      '• Tipe Rumah: ' + houseName,
      '• Pilihan Kavling: ' + unitLabel,
      '• Rencana Cicilan Peningkatan Mutu: ' + upgradeMonths + 'x sebelum Akad Kredit',
      '• Minat Tenor KPR Subsidi: ' + tenorYears + ' Tahun (FLAT)',
    ];

    if (quizSummary) {
      lines.push('• Hasil Cek KPR: ' + quizSummary);
    }

    lines.push('Mohon bantuannya untuk proses BI Checking awal (saya siap kirim foto KTP). Terima kasih.');

    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  /**
   * Summarizes unit availability counts and unique block list.
   */
  function summarizeUnits(units) {
    const list = Array.isArray(units) ? units : [];
    const counts = { Available: 0, Booked: 0, Sold: 0, total: list.length };
    const blocks = [];

    for (let i = 0; i < list.length; i++) {
      const u = list[i];
      if (u.status === 'Available') {
        counts.Available++;
      } else if (u.status === 'Booked') {
        counts.Booked++;
      } else {
        counts.Sold++;
      }
      if (u.block && blocks.indexOf(u.block) === -1) {
        blocks.push(u.block);
      }
    }

    return { counts: counts, blocks: blocks };
  }

  /**
   * Maps internal unit status to user-facing Indonesian label.
   */
  function getStatusLabel(status) {
    if (status === 'Available') return 'Tersedia';
    if (status === 'Booked') return 'Booked';
    return 'Terjual';
  }

  /**
   * Attaches zero-broken-image fallbacks to all images on the page.
   */
  function attachImageFallbacks() {
    const images = document.querySelectorAll('img');
    images.forEach(function (img) {
      img.addEventListener('error', function () {
        if (img.dataset.fallbackApplied === '1') return;
        img.dataset.fallbackApplied = '1';
        const wrapper = img.parentElement;
        if (!wrapper) return;
        const fallback = document.createElement('div');
        fallback.className = 'img-fallback-card';
        const title = document.createElement('strong');
        title.textContent = img.dataset.fallbackTitle || img.alt || 'Foto Properti';
        const sub = document.createElement('span');
        sub.textContent = 'Foto unit tersedia di kantor pemasaran';
        fallback.appendChild(title);
        fallback.appendChild(sub);
        img.style.display = 'none';
        wrapper.appendChild(fallback);
      });
    });
  }

  /**
   * Initializes scroll-reveal animations with IntersectionObserver.
   */
  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal-on-scroll');
    if (!targets.length) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /**
   * Initializes public landing page interactivity from window.__PROPERTY_DATA__.
   */
  function initPublicPage() {
    const data = window.__PROPERTY_DATA__;
    if (!data) return;

    const project = data.project || {};
    const pricing = data.pricing || {};
    const houseTypes = Array.isArray(data.house_types) ? data.house_types : [];
    const units = Array.isArray(data.units) ? data.units : [];

    // Shared reactive buyer state
    const state = {
      selectedHouseId: houseTypes[0] ? houseTypes[0].id : '',
      renoMode: 'after',
      blockFilter: 'ALL',
      inspectedUnitId: null,
      lockedUnitId: null,
      upgradeMonths: Number(pricing.default_installment_months) || 4,
      tenorYears: 15,
      buyerName: '',
      quizSummary: '',
    };

    // Pre-select first available unit for inspection so the inspector is informative on load
    const firstAvailable = units.find(function (u) {
      return u.status === 'Available';
    });
    if (firstAvailable) {
      state.inspectedUnitId = firstAvailable.id;
    } else if (units[0]) {
      state.inspectedUnitId = units[0].id;
    }

    function getSelectedHouse() {
      return (
        houseTypes.find(function (h) {
          return h.id === state.selectedHouseId;
        }) ||
        houseTypes[0] ||
        null
      );
    }

    function getUnitById(id) {
      return (
        units.find(function (u) {
          return u.id === id;
        }) || null
      );
    }

    document.documentElement.classList.add('js-ready');

    // Section 1 brick-block entrance animation for "PANGESTU PROPERTI"
    const brickController = createBrickTextController({
      stageEl: document.getElementById('hero-brick-stage'),
      canvasEl: document.getElementById('hero-brick-canvas'),
      headingEl: document.getElementById('hero-brand-title'),
      text: 'PANGESTU PROPERTI',
      durationMs: 2200,
    });
    if (brickController) {
      window.addEventListener('pagehide', brickController.destroy, { once: true });
    }

    // Section 1 video hero autoplay resilience, fallback on error & header transition
    const heroSection = document.getElementById('beranda');
    const siteHeader = document.getElementById('site-header');
    const waBar = document.getElementById('wa-conversion-bar');
    const heroVideo = document.getElementById('hero-bg-video');
    const scrollIndicator = document.getElementById('hero-scroll-indicator');
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (heroVideo) {
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      heroVideo.playsInline = true;

      const handleHeroVideoError = function () {
        heroVideo.style.display = 'none';
      };

      heroVideo.addEventListener('error', handleHeroVideoError);
      heroVideo.querySelectorAll('source').forEach(function (srcEl) {
        srcEl.addEventListener('error', handleHeroVideoError);
      });

      if (prefersReducedMotion) {
        heroVideo.pause();
      } else if (heroVideo.paused) {
        const playPromise = heroVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {});
        }
      }
    }

    if (scrollIndicator) {
      scrollIndicator.addEventListener('click', function (e) {
        const targetId = scrollIndicator.getAttribute('href');
        if (!targetId || targetId.charAt(0) !== '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    function updateChromeOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const heroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight || 720;
      let passedHero = scrollY > Math.max(40, heroHeight - 92);
      if (heroSection && typeof heroSection.getBoundingClientRect === 'function') {
        passedHero = heroSection.getBoundingClientRect().bottom <= 92;
      }
      if (siteHeader) {
        siteHeader.classList.toggle('is-scrolled', passedHero);
      }
      if (waBar) {
        waBar.classList.toggle('is-visible', scrollY > Math.max(160, heroHeight * 0.55));
      }
    }

    let scrollTicking = false;
    function scheduleChromeUpdate() {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(function () {
        scrollTicking = false;
        updateChromeOnScroll();
      });
    }

    updateChromeOnScroll();
    window.addEventListener('scroll', scheduleChromeUpdate, { passive: true });
    window.addEventListener('resize', scheduleChromeUpdate, { passive: true });

    // Mobile nav toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileNav = document.getElementById('mobile-nav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', function () {
        const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
        const nextExpanded = !expanded;
        menuBtn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
        mobileNav.hidden = !nextExpanded;
        if (siteHeader) {
          siteHeader.classList.toggle('is-menu-open', nextExpanded);
        }
      });
      mobileNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          menuBtn.setAttribute('aria-expanded', 'false');
          mobileNav.hidden = true;
          if (siteHeader) {
            siteHeader.classList.remove('is-menu-open');
          }
        });
      });
    }

    // Sync all WhatsApp links & floating bar
    function syncWhatsAppLinks() {
      const house = getSelectedHouse();
      const lockedUnit = getUnitById(state.lockedUnitId);
      const inspectedUnit = getUnitById(state.inspectedUnitId);
      const activeUnit = lockedUnit || inspectedUnit;

      const unitLabel = lockedUnit
        ? lockedUnit.block + ' No. ' + lockedUnit.number + ' (Dipilih untuk Booking)'
        : activeUnit
          ? activeUnit.block + ' No. ' + activeUnit.number
          : 'Belum memilih kavling';

      const waUrl = buildWhatsAppUrl({
        whatsappNumber: project.whatsapp_number,
        projectName: project.name,
        houseName: house ? house.name : 'Tipe 30/60 Subsidi Siap Huni',
        unitLabel: unitLabel,
        upgradeMonths: state.upgradeMonths,
        tenorYears: state.tenorYears,
        buyerName: state.buyerName,
        quizSummary: state.quizSummary,
      });

      const targetIds = ['header-wa-btn', 'floating-wa-btn', 'sim-wa-btn', 'location-wa-btn', 'inspector-wa-btn', 'quiz-wa-submit-btn'];
      targetIds.forEach(function (id) {
        const el = document.getElementById(id);
        if (el) {
          el.setAttribute('href', waUrl);
        }
      });

      const barSelection = document.getElementById('wa-bar-selection');
      if (barSelection) {
        const houseTitle = house ? house.name : 'Tipe 30/60';
        const unitShort = lockedUnit ? lockedUnit.block + ' ' + lockedUnit.number : 'Belum pilih kavling';
        barSelection.textContent =
          houseTitle + ' · ' + unitShort + ' · Booking ' + formatRupiah(pricing.booking_fee || 1850000);
      }
    }

    // House Type Showcase & Before/After Renderer
    function renderHouseShowcase() {
      const house = getSelectedHouse();
      if (!house) return;

      const mainImg = document.getElementById('house-main-image');
      if (mainImg) {
        mainImg.style.display = 'block';
        mainImg.dataset.fallbackApplied = '0';
        const existingFallback = mainImg.parentElement ? mainImg.parentElement.querySelector('.img-fallback-card') : null;
        if (existingFallback) existingFallback.remove();
        mainImg.src = house.image_url || '';
        mainImg.alt = 'Fasad ' + house.name;
      }

      const setText = function (id, val) {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      setText('house-category', house.category || '');
      setText('house-name', house.name || '');
      setText('house-tagline', house.tagline || '');
      setText('house-building-area', house.building_area || '');
      setText('house-land-area', house.land_area || '');
      setText('house-dimensions', house.dimensions || '');
      setText('house-rooms', (house.bedrooms || 2) + ' KT · ' + (house.bathrooms || 1) + ' KM');

      const specsList = document.getElementById('house-specs-list');
      if (specsList) {
        specsList.innerHTML = '';
        (house.specs || []).forEach(function (item) {
          const li = document.createElement('li');
          li.textContent = item;
          specsList.appendChild(li);
        });
      }

      const benefitsList = document.getElementById('house-benefits-list');
      if (benefitsList) {
        benefitsList.innerHTML = '';
        (house.benefits || []).forEach(function (item) {
          const li = document.createElement('li');
          li.textContent = item;
          benefitsList.appendChild(li);
        });
      }

      const selectBtn = document.getElementById('select-house-type-btn');
      if (selectBtn) {
        selectBtn.dataset.houseId = house.id;
      }

      renderRenovationTab();
      syncWhatsAppLinks();
    }

    function renderRenovationTab() {
      const house = getSelectedHouse();
      if (!house) return;
      const isAfter = state.renoMode === 'after';

      const img = document.getElementById('reno-compare-image');
      if (img) {
        img.style.display = 'block';
        img.dataset.fallbackApplied = '0';
        const existingFallback = img.parentElement ? img.parentElement.querySelector('.img-fallback-card') : null;
        if (existingFallback) existingFallback.remove();
        img.src = isAfter ? house.after_image_url || '' : house.before_image_url || '';
        img.alt = isAfter
          ? 'Dapur siap huni tertutup standar Bumi Indah Lestari 2'
          : 'Kondisi rumah subsidi standar sebelum renovasi';
      }

      const label = document.getElementById('reno-image-label');
      if (label) {
        label.textContent = isAfter
          ? 'Standar Serah Terima · Dapur Tertutup & Siap Pakai'
          : 'Rumah Subsidi Umum · Lahan Belakang Terbuka Tanpa Dapur';
      }

      const heading = document.getElementById('reno-mode-heading');
      if (heading) {
        heading.textContent = isAfter
          ? 'Sudah Termasuk dalam Biaya Peningkatan Mutu (' + formatRupiah(pricing.quality_upgrade_fee || 15000000) + ')'
          : 'Kenapa Rumah Subsidi Biasa Umumnya Butuh Biaya Renovasi Rp 25–35 Juta?';
      }

      const caption = document.getElementById('reno-caption-text');
      if (caption) {
        caption.textContent = isAfter ? house.after_caption || '' : house.before_caption || '';
      }

      const afterBtn = document.getElementById('tab-after-btn');
      const beforeBtn = document.getElementById('tab-before-btn');
      if (afterBtn && beforeBtn) {
        afterBtn.classList.toggle('is-active', isAfter);
        afterBtn.setAttribute('aria-selected', isAfter ? 'true' : 'false');
        beforeBtn.classList.toggle('is-active', !isAfter);
        beforeBtn.setAttribute('aria-selected', !isAfter ? 'true' : 'false');
      }
    }

    // Bind house type tabs
    const houseTabs = document.getElementById('house-type-tabs');
    if (houseTabs) {
      houseTabs.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-house-id]');
        if (!btn) return;
        state.selectedHouseId = btn.dataset.houseId;
        houseTabs.querySelectorAll('button[data-house-id]').forEach(function (b) {
          const active = b.dataset.houseId === state.selectedHouseId;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderHouseShowcase();
      });
    }

    const selectHouseBtn = document.getElementById('select-house-type-btn');
    if (selectHouseBtn) {
      selectHouseBtn.addEventListener('click', function () {
        syncWhatsAppLinks();
        const siteplanSection = document.getElementById('siteplan');
        if (siteplanSection) {
          siteplanSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // Bind Before / After tabs
    document.querySelectorAll('button[data-reno-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.renoMode = btn.dataset.renoMode === 'before' ? 'before' : 'after';
        renderRenovationTab();
      });
    });

    // Siteplan Renderer & Unit Inspector
    function renderSiteplan() {
      const grid = document.getElementById('siteplan-grid');
      if (!grid) return;

      const summary = summarizeUnits(units);
      const cAvail = document.getElementById('count-available');
      const cBooked = document.getElementById('count-booked');
      const cSold = document.getElementById('count-sold');
      if (cAvail) cAvail.textContent = String(summary.counts.Available);
      if (cBooked) cBooked.textContent = String(summary.counts.Booked);
      if (cSold) cSold.textContent = String(summary.counts.Sold);

      grid.innerHTML = '';
      const blocksToShow =
        state.blockFilter === 'ALL'
          ? summary.blocks
          : summary.blocks.filter(function (b) {
              return b === state.blockFilter;
            });

      blocksToShow.forEach(function (blockName) {
        const blockUnits = units.filter(function (u) {
          return u.block === blockName;
        });
        const availInBlock = blockUnits.filter(function (u) {
          return u.status === 'Available';
        }).length;

        const blockWrap = document.createElement('div');
        blockWrap.className = 'block-group';

        const header = document.createElement('div');
        header.className = 'block-group-header';

        const h3 = document.createElement('h3');
        h3.className = 'block-group-title';
        h3.textContent = blockName;

        const meta = document.createElement('span');
        meta.className = 'block-group-meta tabular-nums';
        meta.textContent = availInBlock + ' dari ' + blockUnits.length + ' kavling tersedia';

        header.appendChild(h3);
        header.appendChild(meta);
        blockWrap.appendChild(header);

        const lotGrid = document.createElement('div');
        lotGrid.className = 'lot-grid';

        blockUnits.forEach(function (unit) {
          const btn = document.createElement('button');
          btn.type = 'button';
          const statusClass = 'status-' + String(unit.status || 'Available').toLowerCase();
          const isInspected = state.inspectedUnitId === unit.id;
          const isLocked = state.lockedUnitId === unit.id;

          btn.className =
            'lot-tile ' + statusClass + (isInspected ? ' is-inspected' : '') + (isLocked ? ' is-locked' : '');
          btn.dataset.unitId = unit.id;
          btn.setAttribute(
            'aria-label',
            'Kavling ' + unit.block + ' ' + unit.number + ', status ' + getStatusLabel(unit.status) + ', ukuran ' + unit.dimensions
          );
          btn.setAttribute('aria-pressed', isLocked ? 'true' : 'false');

          const numSpan = document.createElement('span');
          numSpan.className = 'lot-number';
          numSpan.textContent = unit.number;

          const statusSpan = document.createElement('span');
          statusSpan.className = 'lot-status-label';
          statusSpan.textContent = isLocked ? 'Pilihan Anda' : getStatusLabel(unit.status);

          const dimSpan = document.createElement('span');
          dimSpan.className = 'lot-dim';
          dimSpan.textContent = unit.dimensions;

          btn.appendChild(numSpan);
          btn.appendChild(statusSpan);
          btn.appendChild(dimSpan);
          lotGrid.appendChild(btn);
        });

        blockWrap.appendChild(lotGrid);
        grid.appendChild(blockWrap);
      });

      renderUnitInspector();
    }

    function renderUnitInspector() {
      const unit = getUnitById(state.inspectedUnitId);
      const titleEl = document.getElementById('inspector-unit-title');
      const statusEl = document.getElementById('inspector-unit-status');
      const blockNumEl = document.getElementById('inspector-block-num');
      const typeEl = document.getElementById('inspector-house-type');
      const dimEl = document.getElementById('inspector-dimensions');
      const posEl = document.getElementById('inspector-position');
      const lockBtn = document.getElementById('lock-unit-btn');
      const feedbackEl = document.getElementById('inspector-feedback');

      if (!unit) return;

      if (titleEl) titleEl.textContent = unit.block + ' · Kavling ' + unit.number;
      if (statusEl) {
        if (state.lockedUnitId === unit.id) {
          statusEl.textContent = 'Status: Tersedia (Telah Anda pilih untuk booking ' + formatRupiah(pricing.booking_fee || 1850000) + ').';
        } else if (unit.status === 'Available') {
          statusEl.textContent = 'Status: Tersedia. Siap dikunci dengan Booking Fee ' + formatRupiah(pricing.booking_fee || 1850000) + '.';
        } else if (unit.status === 'Booked') {
          statusEl.textContent = 'Status: Booked. Sedang dalam proses pemberkasan KPR calon pembeli lain.';
        } else {
          statusEl.textContent = 'Status: Terjual. Silakan pilih kavling lain yang berstatus Tersedia.';
        }
      }

      if (blockNumEl) blockNumEl.textContent = unit.block + ' / ' + unit.number;
      if (typeEl) typeEl.textContent = unit.house_type_name || 'Tipe 30/60';
      if (dimEl) dimEl.textContent = unit.dimensions || '6m × 10m';
      if (posEl) posEl.textContent = unit.position || '-';

      if (lockBtn) {
        const isAvailable = unit.status === 'Available';
        const isLocked = state.lockedUnitId === unit.id;
        lockBtn.disabled = !isAvailable;
        if (!isAvailable) {
          lockBtn.textContent = 'Kavling ' + getStatusLabel(unit.status) + ' (Pilih Unit Lain)';
        } else if (isLocked) {
          lockBtn.textContent = 'Kavling ' + unit.number + ' Sudah Dikunci ✓';
        } else {
          lockBtn.textContent = 'Kunci Pilihan Unit ' + unit.number + ' (' + formatRupiah(pricing.booking_fee || 1850000) + ')';
        }
      }

      if (feedbackEl && state.lockedUnitId !== unit.id) {
        feedbackEl.textContent = '';
      }

      syncWhatsAppLinks();
    }

    const siteplanGrid = document.getElementById('siteplan-grid');
    if (siteplanGrid) {
      siteplanGrid.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-unit-id]');
        if (!btn) return;
        state.inspectedUnitId = btn.dataset.unitId;
        renderSiteplan();
      });
    }

    const blockFilterTabs = document.getElementById('block-filter-tabs');
    if (blockFilterTabs) {
      blockFilterTabs.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-block-filter]');
        if (!btn) return;
        state.blockFilter = btn.dataset.blockFilter || 'ALL';
        blockFilterTabs.querySelectorAll('button[data-block-filter]').forEach(function (b) {
          const active = b.dataset.blockFilter === state.blockFilter;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderSiteplan();
      });
    }

    const lockUnitBtn = document.getElementById('lock-unit-btn');
    if (lockUnitBtn) {
      lockUnitBtn.addEventListener('click', function () {
        const unit = getUnitById(state.inspectedUnitId);
        if (!unit || unit.status !== 'Available') return;
        state.lockedUnitId = unit.id;
        if (unit.house_type_id) {
          state.selectedHouseId = unit.house_type_id;
          if (houseTabs) {
            houseTabs.querySelectorAll('button[data-house-id]').forEach(function (b) {
              const active = b.dataset.houseId === state.selectedHouseId;
              b.classList.toggle('is-active', active);
              b.setAttribute('aria-selected', active ? 'true' : 'false');
            });
          }
          renderHouseShowcase();
        }
        renderSiteplan();
        const feedbackEl = document.getElementById('inspector-feedback');
        if (feedbackEl) {
          feedbackEl.textContent =
            'Kavling ' + unit.block + ' ' + unit.number + ' berhasil dikunci pada formulir WhatsApp Anda. Klik "Chat WhatsApp Sekarang" untuk konfirmasi booking.';
        }
      });
    }

    // Transparent Cost & Installment Simulator
    function renderSimulator() {
      const calc = calculateCostBreakdown(pricing, state.upgradeMonths);
      const kprMonthly = calculateKprMonthly(
        pricing.subsidi_ceiling_price || 185000000,
        pricing.kpr_interest_rate || 5,
        state.tenorYears
      );

      const monthsLabel = document.getElementById('sim-months-label');
      const monthlyEl = document.getElementById('sim-upgrade-monthly');
      const kprMonthlyEl = document.getElementById('sim-kpr-monthly');
      const totalEl = document.getElementById('ledger-total');

      if (monthsLabel) {
        monthsLabel.textContent =
          calc.months === 1 ? '1× Pembayaran Penuh' : calc.months + '× Cicilan (' + calc.months + ' Bulan)';
      }
      if (monthlyEl) {
        monthlyEl.textContent = formatRupiah(calc.monthlyUpgradeInstallment) + ' / bln';
      }
      if (kprMonthlyEl) {
        kprMonthlyEl.textContent = formatRupiah(kprMonthly) + ' / bln';
      }
      if (totalEl) {
        totalEl.textContent = formatRupiah(calc.totalAllIn);
      }

      syncWhatsAppLinks();
    }

    const slider = document.getElementById('upgrade-months-slider');
    if (slider) {
      slider.addEventListener('input', function () {
        state.upgradeMonths = Number(slider.value) || 1;
        renderSimulator();
      });
    }

    const tenorGroup = document.getElementById('kpr-tenor-group');
    if (tenorGroup) {
      tenorGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-tenor]');
        if (!btn) return;
        state.tenorYears = Number(btn.dataset.tenor) || 15;
        tenorGroup.querySelectorAll('button[data-tenor]').forEach(function (b) {
          const active = Number(b.dataset.tenor) === state.tenorYears;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        renderSimulator();
      });
    }

    // 3-Step KPR Qualification & BI Checking Readiness Quiz
    const quizForm = document.getElementById('kpr-quiz-form');
    const resultPanel = document.getElementById('quiz-result-panel');
    let currentQuizStep = 1;

    function showQuizStep(stepNum) {
      currentQuizStep = stepNum;
      document.querySelectorAll('.quiz-pane').forEach(function (pane) {
        const isCurrent = Number(pane.dataset.quizStep) === stepNum;
        pane.hidden = !isCurrent;
      });
      document.querySelectorAll('.quiz-step-dot').forEach(function (dot) {
        const ind = Number(dot.dataset.stepInd);
        dot.classList.toggle('is-active', ind === stepNum);
        dot.classList.toggle('is-done', ind < stepNum);
      });
    }

    if (quizForm && resultPanel) {
      quizForm.addEventListener('click', function (e) {
        const nextBtn = e.target.closest('button[data-quiz-next]');
        if (nextBtn) {
          const targetStep = Number(nextBtn.dataset.quizNext);
          if (currentQuizStep === 1) {
            const chosen = quizForm.querySelector('input[name="income"]:checked');
            const err1 = document.getElementById('quiz-err-1');
            if (!chosen) {
              if (err1) err1.textContent = 'Silakan pilih kisaran penghasilan bulanan Anda terlebih dahulu.';
              return;
            }
            if (err1) err1.textContent = '';
          }
          if (currentQuizStep === 2) {
            const chosen = quizForm.querySelector('input[name="first_home"]:checked');
            const err2 = document.getElementById('quiz-err-2');
            if (!chosen) {
              if (err2) err2.textContent = 'Silakan pilih status kepemilikan rumah Anda.';
              return;
            }
            if (err2) err2.textContent = '';
          }
          showQuizStep(targetStep);
          return;
        }

        const prevBtn = e.target.closest('button[data-quiz-prev]');
        if (prevBtn) {
          showQuizStep(Number(prevBtn.dataset.quizPrev));
        }
      });

      quizForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const err3 = document.getElementById('quiz-err-3');
        const incomeEl = quizForm.querySelector('input[name="income"]:checked');
        const firstHomeEl = quizForm.querySelector('input[name="first_home"]:checked');
        const ktpEl = quizForm.querySelector('input[name="ktp_status"]:checked');
        const nameInput = document.getElementById('quiz-name');
        const phoneInput = document.getElementById('quiz-phone');

        const buyerName = nameInput ? nameInput.value.trim() : '';
        const buyerPhone = phoneInput ? phoneInput.value.trim() : '';

        if (buyerName.length < 2) {
          if (err3) err3.textContent = 'Mohon isi nama lengkap Anda sesuai KTP.';
          return;
        }
        if (buyerPhone.replace(/[^0-9]/g, '').length < 9) {
          if (err3) err3.textContent = 'Mohon isi nomor WhatsApp aktif (minimal 9 digit angka).';
          return;
        }
        if (!ktpEl) {
          if (err3) err3.textContent = 'Silakan pilih status kesiapan KTP & BI Checking Anda.';
          return;
        }
        if (err3) err3.textContent = '';

        const evalRes = evaluateKprReadiness({
          income: incomeEl ? incomeEl.value : '',
          first_home: firstHomeEl ? firstHomeEl.value : '',
          ktp_status: ktpEl.value,
          buyer_name: buyerName,
        });

        state.buyerName = buyerName;
        state.quizSummary = evalRes.title + ' (WA: ' + buyerPhone + ')';
        syncWhatsAppLinks();

        const kickerEl = document.getElementById('quiz-result-kicker');
        const titleEl = document.getElementById('quiz-result-title');
        const descEl = document.getElementById('quiz-result-desc');
        const stepsEl = document.getElementById('quiz-result-steps');

        if (kickerEl) kickerEl.textContent = evalRes.kicker;
        if (titleEl) titleEl.textContent = evalRes.title;
        if (descEl) descEl.textContent = evalRes.description;
        if (stepsEl) {
          stepsEl.innerHTML = '';
          evalRes.nextSteps.forEach(function (stepText) {
            const li = document.createElement('li');
            li.textContent = stepText;
            stepsEl.appendChild(li);
          });
        }

        quizForm.hidden = true;
        resultPanel.hidden = false;
      });

      const resetBtn = document.getElementById('quiz-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          quizForm.reset();
          state.quizSummary = '';
          resultPanel.hidden = true;
          quizForm.hidden = false;
          showQuizStep(1);
          syncWhatsAppLinks();
        });
      }
    }

    // Initial render
    renderHouseShowcase();
    renderSiteplan();
    renderSimulator();
  }

  /**
   * Initializes Super User Admin Panel enhancements (accessible custom confirm dialog).
   */
  function initAdminPage() {
    const dialog = document.getElementById('admin-confirm-dialog');
    const msgEl = document.getElementById('confirm-dialog-message');
    const cancelBtn = document.getElementById('confirm-cancel-btn');
    const proceedBtn = document.getElementById('confirm-proceed-btn');
    let pendingForm = null;

    if (!dialog || !cancelBtn || !proceedBtn) return;

    document.querySelectorAll('form[data-confirm-delete]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        if (form.dataset.confirmed === '1') return;
        e.preventDefault();
        pendingForm = form;
        if (msgEl) {
          msgEl.textContent = form.dataset.confirmDelete || 'Apakah Anda yakin ingin menghapus data ini?';
        }
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', 'open');
        }
      });
    });

    cancelBtn.addEventListener('click', function () {
      pendingForm = null;
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    });

    proceedBtn.addEventListener('click', function () {
      if (pendingForm) {
        pendingForm.dataset.confirmed = '1';
        pendingForm.submit();
      }
    });
  }

  function bootstrapApp() {
    attachImageFallbacks();
    initScrollReveal();
    const pageType = document.body ? document.body.dataset.page : '';
    if (pageType === 'public') {
      initPublicPage();
    } else if (pageType === 'admin') {
      initAdminPage();
    }
  }

  return {
    formatRupiah: formatRupiah,
    calculateCostBreakdown: calculateCostBreakdown,
    calculateKprMonthly: calculateKprMonthly,
    evaluateKprReadiness: evaluateKprReadiness,
    buildWhatsAppUrl: buildWhatsAppUrl,
    summarizeUnits: summarizeUnits,
    getStatusLabel: getStatusLabel,
    createBrickTextController: createBrickTextController,
    bootstrapApp: bootstrapApp,
  };
});
