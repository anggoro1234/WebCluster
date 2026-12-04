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

  function easeOutBackSoft(t) {
    const c1 = 1.45;
    const c3 = c1 + 1;
    const u = t - 1;
    return 1 + c3 * u * u * u + c1 * u * u;
  }

  /**
   * Creates a lightweight, self-pausing 2D Canvas interlocking brick-fragment controller
   * for "PANGESTU PROPERTI":
   * - ~1.8s finite zoom-in/zoom-out brick entrance settling to crisp static text (0 idle rAF)
   * - Press, hold & drag (mouse/touch) detaches bricks into a smooth staggered snake trail
   * - Release springs all fragments cleanly back to exact origin coordinates and stops rAF
   */
  function createBrickTextController(opts) {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !opts) {
      return null;
    }

    const stageEl = opts.stageEl || null;
    const canvasEl = opts.canvasEl || null;
    const headingEl = opts.headingEl || null;
    const sectionEl = opts.sectionEl || (stageEl && stageEl.parentElement) || stageEl;
    const phrase = typeof opts.text === 'string' && opts.text.trim() ? opts.text.trim() : 'PANGESTU PROPERTI';
    const entranceMs = Math.max(1500, Math.min(2400, Number(opts.durationMs) || 1800));
    const returnMs = 920;

    if (!stageEl || !canvasEl || !sectionEl || typeof canvasEl.getContext !== 'function') {
      return null;
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      stageEl.classList.remove('is-brick-ready', 'is-dragging');
      sectionEl.classList.remove('is-brick-ready', 'is-brick-dragging');
      return {
        replay: function () {},
        pause: function () {},
        destroy: function () {},
      };
    }

    const ctx = canvasEl.getContext('2d');
    const maskCanvas = document.createElement('canvas');
    const maskCtx = typeof maskCanvas.getContext === 'function' ? maskCanvas.getContext('2d') : null;
    const finalCanvas = document.createElement('canvas');
    const finalCtx = typeof finalCanvas.getContext === 'function' ? finalCanvas.getContext('2d') : null;
    if (!ctx || !maskCtx) {
      return null;
    }

    const BRICK_TINTS = ['#FFFFFF', '#E2E8F0', '#F5EFE6', '#D1FAE5'];
    const FONT_STACK = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const MAX_TRAIL_POINTS = 64;
    const FINAL_PAD = 20;

    let dpr = 1;
    let logicalW = 0;
    let logicalH = 0;
    let textBoxW = 0;
    let textBoxH = 0;
    let maskPixW = 0;
    let maskPixH = 0;
    let finalPixW = 0;
    let finalPixH = 0;
    let originX = 0;
    let originY = 0;
    let lastSectionW = 0;
    let lastSectionH = 0;
    let fontSize = 64;
    let trackingPx = 8;
    let brickUnitW = 18;
    let lineLayouts = [];
    let bricks = [];
    let chainOrder = [];
    let peakZoomScale = 1.12;

    let mode = 'idle'; // 'entrance' | 'dragging' | 'returning' | 'idle'
    let rafId = null;
    let hoveredIdx = -1;
    let destroyed = false;
    let pendingFontRebuild = false;
    let resizeTimer = null;
    let resizeObserver = null;

    // Drag & snake-trail state
    let activePointerId = null;
    let dragListenersAttached = false;
    let pressX = 0;
    let pressY = 0;
    let pressTime = 0;
    let dragDistance = 0;
    let pointerX = 0;
    let pointerY = 0;
    let headX = 0;
    let headY = 0;
    let trail = [];
    let lastFrameTs = 0;
    let returnStartTs = 0;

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

    function drawTrackedText(targetCtx, lines, tracking, sizePx, offsetX, offsetY) {
      targetCtx.font = '800 ' + sizePx + 'px ' + FONT_STACK;
      targetCtx.textBaseline = 'middle';
      targetCtx.textAlign = 'left';

      for (let l = 0; l < lines.length; l++) {
        const line = lines[l];
        let cursorX = line.x + offsetX;
        const drawY = line.y + offsetY;
        for (let i = 0; i < line.text.length; i++) {
          const ch = line.text[i];
          targetCtx.fillText(ch, cursorX, drawY);
          cursorX += targetCtx.measureText(ch).width + tracking;
        }
      }
    }

    function computeTextLayout(stageWidth) {
      textBoxW = Math.max(280, Math.min(1180, Math.round(stageWidth)));
      const padX = textBoxW >= 640 ? 36 : 16;
      const padY = 14;
      const maxTextW = Math.max(200, textBoxW - padX * 2);

      const words = phrase.split(/\s+/);
      const useTwoLines = textBoxW < 640 && words.length >= 2;
      const rawLines = useTwoLines ? [words[0], words.slice(1).join(' ')] : [phrase];

      let baseSize = useTwoLines
        ? clamp(Math.round(textBoxW * 0.115), 28, 48)
        : clamp(Math.round(textBoxW * 0.066), 34, 72);
      let baseTracking = useTwoLines
        ? Math.max(2, Math.round(baseSize * 0.1))
        : Math.max(3, Math.round(baseSize * (textBoxW >= 960 ? 0.15 : 0.09)));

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
      textBoxH = Math.max(76, totalTextH + padY * 2);

      ctx.font = '800 ' + fontSize + 'px ' + FONT_STACK;
      lineLayouts = [];
      let minX = textBoxW;
      let maxX = 0;
      const topY = (textBoxH - totalTextH) / 2;

      for (let l = 0; l < rawLines.length; l++) {
        const lineStr = rawLines[l];
        const lineW = measureTrackedLine(ctx, lineStr, trackingPx);
        const startX = (textBoxW - lineW) / 2;
        const centerY = topY + l * lineHeight + lineHeight / 2;
        if (startX < minX) minX = startX;
        if (startX + lineW > maxX) maxX = startX + lineW;
        lineLayouts.push({ text: lineStr, x: startX, y: centerY, w: lineW });
      }

      return {
        minX: clamp(Math.floor(minX - 6), 0, textBoxW),
        maxX: clamp(Math.ceil(maxX + 6), 0, textBoxW),
        minY: clamp(Math.floor(topY - 4), 0, textBoxH),
        maxY: clamp(Math.ceil(topY + totalTextH + 4), 0, textBoxH),
      };
    }

    function syncStageOrigin() {
      const secRect = typeof sectionEl.getBoundingClientRect === 'function' ? sectionEl.getBoundingClientRect() : null;
      const stRect = typeof stageEl.getBoundingClientRect === 'function' ? stageEl.getBoundingClientRect() : null;
      if (secRect && stRect && secRect.width > 0 && stRect.width > 0 && stRect.height > 0) {
        originX = Math.round(stRect.left - secRect.left + (stRect.width - textBoxW) * 0.5);
        originY = Math.round(stRect.top - secRect.top + (stRect.height - textBoxH) * 0.5);
      } else {
        originX = Math.round((logicalW - textBoxW) * 0.5);
        originY = Math.round((logicalH - textBoxH) * 0.5);
      }
    }

    function buildBricks() {
      const secW = sectionEl.clientWidth || (window.innerWidth || 960);
      const secH = sectionEl.clientHeight || Math.max(580, window.innerHeight || 680);
      const stageW = stageEl.clientWidth || Math.min(1180, secW - 32);

      lastSectionW = secW;
      lastSectionH = secH;
      logicalW = Math.max(280, Math.round(secW));
      logicalH = Math.max(200, Math.round(secH));
      // Cap DPR to 1.5 on full-viewport canvas to keep GPU compositing lightweight & crisp
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      const bounds = computeTextLayout(stageW);

      // Reserve exact text height on stageEl so layout never shifts when H1 hides visually
      if (stageEl.style) {
        stageEl.style.height = textBoxH + 'px';
      }
      stageEl.classList.add('is-brick-ready');
      sectionEl.classList.add('is-brick-ready');
      syncStageOrigin();

      const canvasPixW = Math.max(1, Math.round(logicalW * dpr));
      const canvasPixH = Math.max(1, Math.round(logicalH * dpr));
      canvasEl.width = canvasPixW;
      canvasEl.height = canvasPixH;
      if (canvasEl.style) {
        canvasEl.style.width = logicalW + 'px';
        canvasEl.style.height = logicalH + 'px';
      }

      maskPixW = Math.max(1, Math.round(textBoxW * dpr));
      maskPixH = Math.max(1, Math.round(textBoxH * dpr));
      maskCanvas.width = maskPixW;
      maskCanvas.height = maskPixH;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskCtx.clearRect(0, 0, textBoxW, textBoxH);
      maskCtx.fillStyle = '#FFFFFF';
      drawTrackedText(maskCtx, lineLayouts, trackingPx, fontSize, 0, 0);

      // Pre-bake crisp shadowed final text ONCE so animation frames avoid per-frame shadowBlur
      if (finalCtx) {
        const fw = textBoxW + FINAL_PAD * 2;
        const fh = textBoxH + FINAL_PAD * 2;
        finalPixW = Math.max(1, Math.round(fw * dpr));
        finalPixH = Math.max(1, Math.round(fh * dpr));
        finalCanvas.width = finalPixW;
        finalCanvas.height = finalPixH;
        finalCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        finalCtx.clearRect(0, 0, fw, fh);
        finalCtx.shadowColor = 'rgba(10, 15, 28, 0.58)';
        finalCtx.shadowBlur = 14;
        finalCtx.shadowOffsetX = 0;
        finalCtx.shadowOffsetY = 4;
        finalCtx.fillStyle = '#FFFFFF';
        drawTrackedText(finalCtx, lineLayouts, trackingPx, fontSize, FINAL_PAD, FINAL_PAD);
        finalCtx.shadowColor = 'transparent';
        finalCtx.shadowBlur = 0;
      }

      let imgData;
      try {
        imgData = maskCtx.getImageData(0, 0, maskPixW, maskPixH).data;
      } catch (e) {
        stageEl.classList.remove('is-brick-ready');
        sectionEl.classList.remove('is-brick-ready');
        return false;
      }

      // Architectural brick sizing keeps count ~100-170 for buttery 60fps across all devices
      const brickH = Math.max(7, Math.round(fontSize / 5.4));
      const brickW = Math.round(brickH * 2.1);
      brickUnitW = brickW;
      const spanW = Math.max(1, bounds.maxX - bounds.minX);
      const spanH = Math.max(1, bounds.maxY - bounds.minY);
      const safeScaleCeiling = (logicalW * 0.94) / Math.max(1, spanW);
      peakZoomScale = clamp(Math.min(logicalW >= 640 ? 1.14 : 1.08, safeScaleCeiling), 1.04, 1.16);
      const nextBricks = [];

      let row = 0;
      for (let rawY = bounds.minY; rawY < bounds.maxY; rawY += brickH) {
        const stagger = row % 2 === 1 ? -Math.floor(brickW * 0.5) : 0;
        let col = 0;
        for (let rawX = bounds.minX + stagger; rawX < bounds.maxX; rawX += brickW) {
          const x0 = Math.max(0, Math.round(rawX));
          const y0 = Math.max(0, Math.round(rawY));
          const x1 = Math.min(textBoxW, Math.round(rawX + brickW));
          const y1 = Math.min(textBoxH, Math.round(rawY + brickH));
          const w = x1 - x0;
          const h = y1 - y0;

          if (w >= 2 && h >= 2) {
            let covered = false;
            const samples = [0.2, 0.5, 0.8];
            for (let syi = 0; syi < samples.length && !covered; syi++) {
              const py = Math.min(maskPixH - 1, Math.max(0, Math.round((y0 + h * samples[syi]) * dpr)));
              for (let sxi = 0; sxi < samples.length; sxi++) {
                const px = Math.min(maskPixW - 1, Math.max(0, Math.round((x0 + w * samples[sxi]) * dpr)));
                const alpha = imgData[(py * maskPixW + px) * 4 + 3];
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
              const sw = Math.min(maskPixW - sx, Math.max(1, Math.round(w * dpr)));
              const sh = Math.min(maskPixH - sy, Math.max(1, Math.round(h * dpr)));
              const worldX = originX + x0;
              const worldY = originY + y0;

              nextBricks.push({
                x: worldX,
                y: worldY,
                curX: worldX,
                curY: worldY,
                retStartX: worldX,
                retStartY: worldY,
                w: w,
                h: h,
                sx: sx,
                sy: sy,
                sw: sw,
                sh: sh,
                row: row,
                col: col,
                delay: normX * 0.28 + normY * 0.18 + hash * 0.08,
                span: 0.36,
                startDx: dir * (22 + hash * 34),
                startDy: -(24 + hash * 36),
                startScale: (row + col) % 2 === 0 ? 1.44 : 0.5,
                pulseDx: dir * (12 + hash * 18),
                pulseDy: -(12 + hash * 20),
                chainRank: 0,
                chainNorm: 0,
                ribbonOffset: 0,
                tint: BRICK_TINTS[(row * 3 + col) % BRICK_TINTS.length],
              });
            }
          }
          col++;
        }
        row++;
      }

      bricks = nextBricks;
      chainOrder = [];
      for (let i = 0; i < bricks.length; i++) {
        chainOrder.push(i);
      }
      return bricks.length > 0;
    }

    function drawCrispFinalText(alpha, useShadow) {
      if (alpha <= 0.01) return;
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = clamp(alpha, 0, 1);
      if (useShadow !== false && finalCtx && finalPixW > 0 && finalPixH > 0) {
        ctx.drawImage(
          finalCanvas,
          0,
          0,
          finalPixW,
          finalPixH,
          originX - FINAL_PAD,
          originY - FINAL_PAD,
          textBoxW + FINAL_PAD * 2,
          textBoxH + FINAL_PAD * 2
        );
      } else if (maskPixW > 0 && maskPixH > 0) {
        ctx.drawImage(maskCanvas, 0, 0, maskPixW, maskPixH, originX, originY, textBoxW, textBoxH);
      } else {
        ctx.fillStyle = '#FFFFFF';
        drawTrackedText(ctx, lineLayouts, trackingPx, fontSize, originX, originY);
      }
      ctx.globalAlpha = prevAlpha;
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

    function computeEntranceZoom(progress) {
      if (progress < 0.54) {
        const t = easeOutCubic(progress / 0.54);
        return 0.78 + (peakZoomScale - 0.78) * t;
      }
      if (progress < 0.70) {
        const t = (progress - 0.54) / 0.16;
        return peakZoomScale + Math.sin(t * Math.PI) * 0.014;
      }
      if (progress < 0.91) {
        const t = easeInOutCubic((progress - 0.70) / 0.21);
        return peakZoomScale + (0.985 - peakZoomScale) * t;
      }
      const t = easeOutCubic((progress - 0.91) / 0.09);
      return 0.985 + 0.015 * t;
    }

    function drawSheenSweep(progress, startP, endP) {
      if (progress <= startP || progress >= endP || typeof ctx.createLinearGradient !== 'function') return;
      const t = (progress - startP) / (endP - startP);
      const bandW = Math.max(90, textBoxW * 0.22);
      const sweepX = originX - bandW + (textBoxW + bandW * 2) * easeInOutCubic(t);
      const alpha = Math.sin(t * Math.PI) * 0.42;
      if (alpha <= 0.01) return;

      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      const grad = ctx.createLinearGradient(sweepX - bandW * 0.5, originY, sweepX + bandW * 0.5, originY + textBoxH);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.45, 'rgba(167, 243, 208, ' + alpha.toFixed(3) + ')');
      grad.addColorStop(0.55, 'rgba(255, 255, 255, ' + Math.min(0.68, alpha * 1.45).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      // Scope fill strictly to text bounds instead of full-viewport canvas
      ctx.fillRect(originX - 8, originY - 8, textBoxW + 16, textBoxH + 16);
      ctx.restore();
    }

    function renderStatic() {
      if (destroyed) return;
      ctx.clearRect(0, 0, logicalW, logicalH);
      for (let i = 0; i < bricks.length; i++) {
        bricks[i].curX = bricks[i].x;
        bricks[i].curY = bricks[i].y;
      }
      drawCrispFinalText(1, true);
      if (hoveredIdx >= 0) {
        drawHoverHighlight(hoveredIdx);
      }
    }

    function renderEntranceFrame(progress) {
      ctx.clearRect(0, 0, logicalW, logicalH);
      const zoom = computeEntranceZoom(progress);
      const pivotX = originX + textBoxW * 0.5;
      const pivotY = originY + textBoxH * 0.5;

      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.scale(zoom, zoom);
      ctx.translate(-pivotX, -pivotY);
      ctx.lineWidth = 1;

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
        b.curX = cx;
        b.curY = cy;

        const blockAlpha = Math.min(1, localT * 2.4) * (1 - smoothstep(0.52, 0.86, localT));
        const glyphAlpha = smoothstep(0.24, 0.74, localT);
        const seamAlpha = 1 - smoothstep(0.66, 0.94, localT);

        if (blockAlpha > 0.02) {
          ctx.globalAlpha = blockAlpha * 0.92;
          ctx.fillStyle = b.tint;
          ctx.fillRect(cx + 0.75, cy + 0.75, Math.max(1, dw - 1.5), Math.max(1, dh - 1.5));
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
          ctx.strokeRect(cx + 0.5, cy + 0.5, Math.max(1, dw - 1), Math.max(1, dh - 1));
        }

        if (glyphAlpha > 0.02) {
          ctx.globalAlpha = glyphAlpha;
          ctx.drawImage(maskCanvas, b.sx, b.sy, b.sw, b.sh, cx, cy, dw, dh);
          if (seamAlpha > 0.04) {
            ctx.globalAlpha = glyphAlpha * seamAlpha * 0.46;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.82)';
            ctx.strokeRect(cx + 0.5, cy + 0.5, Math.max(1, dw - 1), Math.max(1, dh - 1));
          }
        }
      }

      ctx.globalAlpha = 1;
      if (progress > 0.80) {
        drawCrispFinalText(smoothstep(0.80, 0.98, progress), true);
      }
      drawSheenSweep(progress, 0.52, 0.88);
      ctx.restore();
    }

    function renderDragFrame(now, dt) {
      ctx.clearRect(0, 0, logicalW, logicalH);

      // Subtle anchor silhouette showing where "PANGESTU PROPERTI" will spring back
      drawCrispFinalText(0.1, false);

      const headAlpha = 1 - Math.exp(-dt * 0.026);
      headX += (pointerX - headX) * headAlpha;
      headY += (pointerY - headY) * headAlpha;

      const prevHead = trail.length > 0 ? trail[0] : null;
      const dxHead = prevHead ? headX - prevHead.x : 99;
      const dyHead = prevHead ? headY - prevHead.y : 0;
      const movedSq = dxHead * dxHead + dyHead * dyHead;

      if (!prevHead || movedSq >= 1.44) {
        if (trail.length >= MAX_TRAIL_POINTS) {
          const recycled = trail.pop();
          recycled.x = headX;
          recycled.y = headY;
          trail.unshift(recycled);
        } else {
          trail.unshift({ x: headX, y: headY });
        }
      } else if (trail.length > 2) {
        // Gently gather the snake tail closer while user holds pointer still (zero allocations)
        const recycled = trail.pop();
        recycled.x = headX;
        recycled.y = headY;
        trail.unshift(recycled);
      }

      const trailLen = trail.length;
      const trailMaxIdx = Math.max(1, trailLen - 1);
      const wavePhase = now * 0.0085;
      const canBatchStroke =
        typeof ctx.beginPath === 'function' &&
        typeof ctx.rect === 'function' &&
        typeof ctx.stroke === 'function';

      // Pass 1: update physics and draw brick glyphs tail-to-head without save/restore overhead
      for (let k = chainOrder.length - 1; k >= 0; k--) {
        const b = bricks[chainOrder[k]];
        const tFloat = b.chainNorm * trailMaxIdx;
        const idx0 = Math.min(trailLen - 1, Math.floor(tFloat));
        const idx1 = Math.min(trailLen - 1, idx0 + 1);
        const frac = tFloat - idx0;

        const p0 = trail[idx0];
        const p1 = trail[idx1];
        const tx = p0.x + (p1.x - p0.x) * frac;
        const ty = p0.y + (p1.y - p0.y) * frac;

        const pBefore = trail[idx0 > 0 ? idx0 - 1 : 0];
        const pAfter = trail[idx0 + 1 < trailLen ? idx0 + 1 : trailLen - 1];
        let dirX = pBefore.x - pAfter.x;
        let dirY = pBefore.y - pAfter.y;
        const dirLenSq = dirX * dirX + dirY * dirY;
        if (dirLenSq > 0.0001) {
          const invLen = 1 / Math.sqrt(dirLenSq);
          dirX *= invLen;
          dirY *= invLen;
        } else {
          dirX = 1;
          dirY = 0;
        }

        const nx = -dirY;
        const ny = dirX;
        const wave = Math.sin(wavePhase - b.chainNorm * 11) * (3 + b.chainNorm * 7);
        const lateral = b.ribbonOffset + wave;

        const targetX = tx + nx * lateral - b.w * 0.5;
        const targetY = ty + ny * lateral - b.h * 0.5;

        const rate = 0.028 - b.chainNorm * 0.015;
        const follow = 1 - Math.exp(-dt * rate);
        b.curX += (targetX - b.curX) * follow;
        b.curY += (targetY - b.curY) * follow;

        const scale = 1.06 - b.chainNorm * 0.22;
        const dw = Math.max(2, b.w * scale);
        const dh = Math.max(2, b.h * scale);
        const drawX = b.curX + (b.w - dw) * 0.5;
        const drawY = b.curY + (b.h - dh) * 0.5;
        b.drawX = drawX;
        b.drawY = drawY;
        b.drawW = dw;
        b.drawH = dh;

        ctx.globalAlpha = 0.96 - b.chainNorm * 0.14;
        ctx.drawImage(maskCanvas, b.sx, b.sy, b.sw, b.sh, drawX, drawY, dw, dh);
      }

      // Pass 2: batch emerald seam outlines into just 2 stroke calls (body/tail + bright head)
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1;
      if (canBatchStroke) {
        ctx.beginPath();
        for (let k = chainOrder.length - 1; k >= 0; k--) {
          const b = bricks[chainOrder[k]];
          if (b.chainNorm >= 0.25) {
            ctx.rect(b.drawX + 0.5, b.drawY + 0.5, Math.max(1, b.drawW - 1), Math.max(1, b.drawH - 1));
          }
        }
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.44)';
        ctx.stroke();

        ctx.beginPath();
        for (let k = 0; k < chainOrder.length; k++) {
          const b = bricks[chainOrder[k]];
          if (b.chainNorm < 0.25) {
            ctx.rect(b.drawX + 0.5, b.drawY + 0.5, Math.max(1, b.drawW - 1), Math.max(1, b.drawH - 1));
          } else {
            break;
          }
        }
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)';
        ctx.stroke();
      }
    }

    function renderReturnFrame(elapsedMs) {
      ctx.clearRect(0, 0, logicalW, logicalH);
      const overall = clamp(elapsedMs / returnMs, 0, 1);
      const canBatchStroke =
        typeof ctx.beginPath === 'function' &&
        typeof ctx.rect === 'function' &&
        typeof ctx.stroke === 'function';
      const seamAlpha = 1 - smoothstep(0.56, 0.94, overall);

      ctx.globalAlpha = 1;
      if (canBatchStroke && seamAlpha > 0.03) {
        ctx.beginPath();
      }

      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        const stagger = b.chainNorm * 0.22;
        const localT = clamp((overall - stagger) / (1 - stagger), 0, 1);
        const eased = easeOutBackSoft(localT);

        const cx = b.retStartX + (b.x - b.retStartX) * eased;
        const cy = b.retStartY + (b.y - b.retStartY) * eased;
        b.curX = cx;
        b.curY = cy;

        ctx.drawImage(maskCanvas, b.sx, b.sy, b.sw, b.sh, cx, cy, b.w, b.h);
        if (canBatchStroke && seamAlpha > 0.03) {
          ctx.rect(cx + 0.5, cy + 0.5, Math.max(1, b.w - 1), Math.max(1, b.h - 1));
        }
      }

      if (canBatchStroke && seamAlpha > 0.03) {
        ctx.globalAlpha = seamAlpha * 0.62;
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.88)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (overall > 0.78) {
        drawCrispFinalText(smoothstep(0.78, 1.0, overall), true);
      }
      drawSheenSweep(overall, 0.46, 0.9);
      return overall >= 1;
    }

    function stopRaf() {
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      rafId = null;
      if (mode !== 'dragging') {
        mode = 'idle';
      }
    }

    function detachDragListeners() {
      if (!dragListenersAttached) return;
      dragListenersAttached = false;
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
      window.removeEventListener('blur', onWindowBlur);
      stageEl.removeEventListener('lostpointercapture', onLostPointerCapture);
      sectionEl.removeEventListener('pointerleave', onSectionPointerLeave);
      stageEl.classList.remove('is-dragging');
      sectionEl.classList.remove('is-brick-dragging');
      if (activePointerId !== null && typeof stageEl.releasePointerCapture === 'function') {
        try {
          stageEl.releasePointerCapture(activePointerId);
        } catch (e) {}
      }
      activePointerId = null;
    }

    function scheduleTick(loopFn) {
      if (typeof window.requestAnimationFrame !== 'function') {
        mode = 'idle';
        renderStatic();
        return;
      }
      rafId = window.requestAnimationFrame(loopFn);
    }

    function startEntrance() {
      detachDragListeners();
      stopRaf();
      if (typeof window.requestAnimationFrame !== 'function' || bricks.length === 0) {
        mode = 'idle';
        renderStatic();
        return;
      }

      mode = 'entrance';
      hoveredIdx = -1;
      let startTs = null;

      function tick(now) {
        if (destroyed || mode !== 'entrance') {
          return;
        }
        if (startTs === null) startTs = now;
        const progress = clamp((now - startTs) / entranceMs, 0, 1);
        renderEntranceFrame(progress);
        if (progress < 1) {
          scheduleTick(tick);
        } else {
          rafId = null;
          mode = 'idle';
          if (pendingFontRebuild) {
            pendingFontRebuild = false;
            buildBricks();
          }
          renderStatic();
        }
      }

      scheduleTick(tick);
    }

    function startReturn(isQuickTap) {
      detachDragListeners();
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }

      if (bricks.length === 0 || typeof window.requestAnimationFrame !== 'function') {
        mode = 'idle';
        renderStatic();
        return;
      }

      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        if (isQuickTap) {
          b.retStartX = b.x + b.pulseDx;
          b.retStartY = b.y + b.pulseDy;
        } else {
          b.retStartX = b.curX;
          b.retStartY = b.curY;
        }
      }

      mode = 'returning';
      hoveredIdx = -1;
      returnStartTs = 0;

      function tick(now) {
        if (destroyed || mode !== 'returning') {
          return;
        }
        if (returnStartTs === 0) returnStartTs = now;
        const done = renderReturnFrame(now - returnStartTs);
        if (!done) {
          scheduleTick(tick);
        } else {
          rafId = null;
          mode = 'idle';
          if (pendingFontRebuild) {
            pendingFontRebuild = false;
            buildBricks();
          }
          renderStatic();
        }
      }

      scheduleTick(tick);
    }

    function prepareSnakeChain(anchorX, anchorY) {
      const scored = [];
      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        const d = Math.hypot(b.curX + b.w * 0.5 - anchorX, b.curY + b.h * 0.5 - anchorY);
        scored.push({ idx: i, dist: d });
      }
      scored.sort(function (a, b) {
        return a.dist - b.dist;
      });

      const denom = Math.max(1, scored.length - 1);
      chainOrder = [];
      for (let rank = 0; rank < scored.length; rank++) {
        const b = bricks[scored[rank].idx];
        b.chainRank = rank;
        b.chainNorm = rank / denom;
        b.ribbonOffset = (((rank % 5) - 2) * 0.36) * brickUnitW;
        chainOrder.push(scored[rank].idx);
      }
    }

    function startDragLoop() {
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastFrameTs = 0;

      function tick(now) {
        if (destroyed || mode !== 'dragging') {
          return;
        }
        const dt = lastFrameTs === 0 ? 16 : clamp(now - lastFrameTs, 8, 40);
        lastFrameTs = now;
        renderDragFrame(now, dt);
        scheduleTick(tick);
      }

      scheduleTick(tick);
    }

    function toCanvasPoint(clientX, clientY) {
      const rect = typeof sectionEl.getBoundingClientRect === 'function' ? sectionEl.getBoundingClientRect() : null;
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        return { x: originX + textBoxW * 0.5, y: originY + textBoxH * 0.5 };
      }
      return {
        x: clamp(((clientX - rect.left) / rect.width) * logicalW, 0, logicalW),
        y: clamp(((clientY - rect.top) / rect.height) * logicalH, 0, logicalH),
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

    function onStagePointerDown(e) {
      if (destroyed || bricks.length === 0) return;
      if (typeof e.button === 'number' && e.button !== 0) return;
      if (mode === 'dragging') return;

      if (typeof e.preventDefault === 'function' && e.cancelable !== false) {
        e.preventDefault();
      }

      const pt = typeof e.clientX === 'number'
        ? toCanvasPoint(e.clientX, e.clientY)
        : { x: originX + textBoxW * 0.5, y: originY + textBoxH * 0.5 };

      activePointerId = typeof e.pointerId === 'number' ? e.pointerId : null;
      pressX = pt.x;
      pressY = pt.y;
      pressTime = Date.now();
      dragDistance = 0;
      pointerX = pt.x;
      pointerY = pt.y;
      headX = pt.x;
      headY = pt.y;
      hoveredIdx = -1;

      prepareSnakeChain(pt.x, pt.y);
      trail = [
        { x: pt.x, y: pt.y },
        { x: pt.x, y: pt.y },
      ];

      mode = 'dragging';
      stageEl.classList.add('is-dragging');
      sectionEl.classList.add('is-brick-dragging');

      if (activePointerId !== null && typeof stageEl.setPointerCapture === 'function') {
        try {
          stageEl.setPointerCapture(activePointerId);
        } catch (err) {}
      }

      if (!dragListenersAttached) {
        dragListenersAttached = true;
        window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
        window.addEventListener('pointerup', onWindowPointerUp);
        window.addEventListener('pointercancel', onWindowPointerUp);
        window.addEventListener('blur', onWindowBlur);
        stageEl.addEventListener('lostpointercapture', onLostPointerCapture);
        sectionEl.addEventListener('pointerleave', onSectionPointerLeave);
      }

      startDragLoop();
    }

    function onWindowPointerMove(e) {
      if (destroyed || mode !== 'dragging') return;
      if (e && e.pointerType === 'mouse' && typeof e.buttons === 'number' && e.buttons === 0) {
        finishDrag();
        return;
      }
      if (activePointerId !== null && typeof e.pointerId === 'number' && e.pointerId !== activePointerId) {
        return;
      }
      const pt = toCanvasPoint(e.clientX, e.clientY);
      dragDistance += Math.hypot(pt.x - pointerX, pt.y - pointerY);
      pointerX = pt.x;
      pointerY = pt.y;
    }

    function finishDrag() {
      if (destroyed || mode !== 'dragging') return;
      const heldMs = Date.now() - pressTime;
      const isQuickTap = dragDistance < 6 && heldMs < 180;
      startReturn(isQuickTap);
    }

    function onWindowPointerUp(e) {
      if (activePointerId !== null && typeof e.pointerId === 'number' && e.pointerId !== activePointerId) {
        return;
      }
      finishDrag();
    }

    function onLostPointerCapture() {
      if (mode === 'dragging') {
        finishDrag();
      }
    }

    function onSectionPointerLeave(e) {
      if (mode === 'dragging' && e && e.pointerType === 'mouse') {
        const hasCapture =
          activePointerId !== null &&
          typeof stageEl.hasPointerCapture === 'function' &&
          stageEl.hasPointerCapture(activePointerId);
        if (!hasCapture) {
          finishDrag();
        }
      }
    }

    function onWindowBlur() {
      if (mode === 'dragging') {
        finishDrag();
      }
    }

    function onStagePointerMove(e) {
      if (destroyed || mode !== 'idle' || e.pointerType === 'touch') return;
      const pt = toCanvasPoint(e.clientX, e.clientY);
      const nextIdx = findBrickAt(pt.x, pt.y);
      if (nextIdx !== hoveredIdx) {
        hoveredIdx = nextIdx;
        renderStatic();
      }
    }

    function onStagePointerLeave() {
      if (destroyed || hoveredIdx === -1) return;
      hoveredIdx = -1;
      if (mode === 'idle') {
        renderStatic();
      }
    }

    function onKeyDown(e) {
      if (destroyed) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        prepareSnakeChain(originX + textBoxW * 0.5, originY + textBoxH * 0.5);
        startReturn(true);
      }
    }

    function handleResize() {
      if (destroyed) return;
      const nextW = sectionEl.clientWidth || (window.innerWidth || 960);
      const nextH = sectionEl.clientHeight || Math.max(580, window.innerHeight || 680);
      if (Math.abs(nextW - lastSectionW) < 2 && Math.abs(nextH - lastSectionH) < 24) return;
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(function () {
        resizeTimer = null;
        if (destroyed) return;
        detachDragListeners();
        stopRaf();
        mode = 'idle';
        hoveredIdx = -1;
        if (buildBricks()) {
          renderStatic();
        }
      }, 120);
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'hidden' && mode !== 'idle') {
        detachDragListeners();
        stopRaf();
        mode = 'idle';
        renderStatic();
      }
    }

    if (!buildBricks()) {
      return null;
    }

    if (onReady) {
      onReady(true);
    }
    if (headingEl) {
      headingEl.setAttribute('aria-hidden', 'false');
    }

    stageEl.addEventListener('pointerdown', onStagePointerDown);
    stageEl.addEventListener('pointermove', onStagePointerMove);
    stageEl.addEventListener('pointerleave', onStagePointerLeave);
    stageEl.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(handleResize);
      resizeObserver.observe(sectionEl);
    } else {
      window.addEventListener('resize', handleResize, { passive: true });
    }

    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(function () {
        if (destroyed) return;
        if (mode !== 'idle') {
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
      pause: function () {
        if (!destroyed && mode !== 'idle') {
          detachDragListeners();
          stopRaf();
          mode = 'idle';
          hoveredIdx = -1;
          renderStatic();
        }
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        detachDragListeners();
        stopRaf();
        mode = 'idle';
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
        stageEl.removeEventListener('pointerdown', onStagePointerDown);
        stageEl.removeEventListener('pointermove', onStagePointerMove);
        stageEl.removeEventListener('pointerleave', onStagePointerLeave);
        stageEl.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        stageEl.classList.remove('is-brick-ready', 'is-dragging');
        sectionEl.classList.remove('is-brick-ready', 'is-brick-dragging');
        if (stageEl.style) {
          stageEl.style.height = '';
        }
        // Release GPU backing textures cleanly on unmount
        canvasEl.width = 0;
        canvasEl.height = 0;
        maskCanvas.width = 0;
        maskCanvas.height = 0;
        finalCanvas.width = 0;
        finalCanvas.height = 0;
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

    // Section 1 video hero & interactive snake-trail brick title controller
    const heroSection = document.getElementById('beranda');
    const brickController = createBrickTextController({
      sectionEl: heroSection,
      stageEl: document.getElementById('hero-brick-stage'),
      canvasEl: document.getElementById('hero-brick-canvas'),
      headingEl: document.getElementById('hero-brand-title'),
      text: 'PANGESTU PROPERTI',
      durationMs: 1800,
    });
    if (brickController) {
      window.addEventListener('pagehide', brickController.destroy, { once: true });
    }

    const siteHeader = document.getElementById('site-header');
    const waBar = document.getElementById('wa-conversion-bar');
    const heroVideo = document.getElementById('hero-bg-video');
    const scrollIndicator = document.getElementById('hero-scroll-indicator');
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let heroInView = true;
    let heroVideoFailed = false;

    function syncHeroMediaPlayback() {
      const shouldPlay =
        !prefersReducedMotion &&
        !heroVideoFailed &&
        heroInView &&
        document.visibilityState !== 'hidden';

      if (heroSection) {
        heroSection.classList.toggle('is-offscreen', !heroInView);
      }

      if (!heroInView && brickController && typeof brickController.pause === 'function') {
        brickController.pause();
      }

      if (!heroVideo) return;
      if (shouldPlay) {
        if (heroVideo.paused) {
          const playPromise = heroVideo.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {});
          }
        }
      } else if (!heroVideo.paused) {
        heroVideo.pause();
      }
    }

    if (heroVideo) {
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      heroVideo.playsInline = true;

      const handleHeroVideoError = function () {
        heroVideoFailed = true;
        heroVideo.style.display = 'none';
      };

      heroVideo.addEventListener('error', handleHeroVideoError);
      heroVideo.querySelectorAll('source').forEach(function (srcEl) {
        srcEl.addEventListener('error', handleHeroVideoError);
      });

      syncHeroMediaPlayback();
    }

    let heroObserver = null;
    if (heroSection && typeof IntersectionObserver === 'function') {
      heroObserver = new IntersectionObserver(
        function (entries) {
          const entry = entries[0];
          if (!entry) return;
          const nextInView = entry.isIntersecting;
          if (nextInView !== heroInView) {
            heroInView = nextInView;
            syncHeroMediaPlayback();
          }
        },
        { threshold: 0.02 }
      );
      heroObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', syncHeroMediaPlayback);
    window.addEventListener(
      'pagehide',
      function () {
        if (heroObserver) {
          heroObserver.disconnect();
          heroObserver = null;
        }
        document.removeEventListener('visibilitychange', syncHeroMediaPlayback);
      },
      { once: true }
    );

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

    // Cache hero height so scroll handler performs zero forced layout reflows
    let cachedHeroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight || 720;
    let lastPassedHero = null;
    let lastShowWaBar = null;

    function measureHeroHeight() {
      cachedHeroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight || 720;
    }

    function updateChromeOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const passedHero = scrollY >= Math.max(40, cachedHeroHeight - 92);
      const showWaBar = scrollY > Math.max(160, cachedHeroHeight * 0.55);

      if (siteHeader && passedHero !== lastPassedHero) {
        lastPassedHero = passedHero;
        siteHeader.classList.toggle('is-scrolled', passedHero);
      }
      if (waBar && showWaBar !== lastShowWaBar) {
        lastShowWaBar = showWaBar;
        waBar.classList.toggle('is-visible', showWaBar);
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

    let chromeResizeTimer = null;
    function handleChromeResize() {
      if (chromeResizeTimer !== null) {
        window.clearTimeout(chromeResizeTimer);
      }
      chromeResizeTimer = window.setTimeout(function () {
        chromeResizeTimer = null;
        measureHeroHeight();
        updateChromeOnScroll();
      }, 100);
    }

    updateChromeOnScroll();
    window.addEventListener('scroll', scheduleChromeUpdate, { passive: true });
    window.addEventListener('resize', handleChromeResize, { passive: true });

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

    // Cache WhatsApp link targets once to avoid repeated DOM lookups during slider/tab updates
    const waTargetEls = ['header-wa-btn', 'floating-wa-btn', 'sim-wa-btn', 'location-wa-btn', 'inspector-wa-btn', 'quiz-wa-submit-btn']
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);
    const barSelectionEl = document.getElementById('wa-bar-selection');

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

      for (let i = 0; i < waTargetEls.length; i++) {
        waTargetEls[i].setAttribute('href', waUrl);
      }

      if (barSelectionEl) {
        const houseTitle = house ? house.name : 'Tipe 30/60';
        const unitShort = lockedUnit ? lockedUnit.block + ' ' + lockedUnit.number : 'Belum pilih kavling';
        barSelectionEl.textContent =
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
      setText('house-rooms', (house.bedrooms || 2) + ' Kamar Tidur · ' + (house.bathrooms || 1) + ' Kamar Mandi');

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
      const frag = document.createDocumentFragment();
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
        frag.appendChild(blockWrap);
      });

      grid.appendChild(frag);
      renderUnitInspector();
    }

    function syncSiteplanTilesInPlace() {
      const grid = document.getElementById('siteplan-grid');
      if (!grid) return;
      const tiles = grid.querySelectorAll('button[data-unit-id]');
      for (let i = 0; i < tiles.length; i++) {
        const btn = tiles[i];
        const id = btn.dataset.unitId;
        const isInspected = state.inspectedUnitId === id;
        const isLocked = state.lockedUnitId === id;
        btn.classList.toggle('is-inspected', isInspected);
        btn.classList.toggle('is-locked', isLocked);
        btn.setAttribute('aria-pressed', isLocked ? 'true' : 'false');
        const statusSpan = btn.querySelector('.lot-status-label');
        if (statusSpan) {
          const u = getUnitById(id);
          if (u) {
            statusSpan.textContent = isLocked ? 'Pilihan Anda' : getStatusLabel(u.status);
          }
        }
      }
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
        syncSiteplanTilesInPlace();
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
        syncSiteplanTilesInPlace();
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
