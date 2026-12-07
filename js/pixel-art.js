/* ==========================================================================
   Backstreet Studios — Custom Pixel-Art Canvas Engines
   1. Interactive Hero Pixel Lounge Vignette (hand-coded pixel matrix art)
   2. Pixel-to-HD Photo Reveal Engine (24px -> 12px -> 5px -> HD)
   3. Spinning 3D Pixel-Dot Churchgate Radar Globe (18.93° N, 72.82° E)
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Hero Interactive Pixel Lounge Vignette (160x100 crisp virtual pixels)
     ------------------------------------------------------------------------ */
  function initHeroLounge(canvas, onSparkCallback) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 160;
    const H = 100;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    const sparks = [];
    const motes = [];
    for (let i = 0; i < 14; i++) {
      motes.push({
        x: Math.random() * W,
        y: 12 + Math.random() * 72,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -0.04 - Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Rolling cue ball & 8-ball physics on miniature pool table (x: 44..100, y: 60..84)
    const tableBounds = { minX: 46, maxX: 98, minY: 63, maxY: 82 };
    const cueBall = { x: 56, y: 72, vx: 0.28, vy: 0.14 };
    const eightBall = { x: 80, y: 74, vx: -0.19, vy: 0.16 };

    let frame = 0;
    let rafId = null;

    function px(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function spawnSparks(vx, vy) {
      const palette = ['#F4C430', '#4EC5F1', '#E05A36', '#39C97B', '#F7F4E9'];
      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35;
        const speed = 0.65 + Math.random() * 1.45;
        sparks.push({
          x: vx,
          y: vy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.55,
          life: 24 + Math.floor(Math.random() * 16),
          maxLife: 40,
          color: palette[i % palette.length],
          size: Math.random() > 0.5 ? 2 : 1
        });
      }
    }

    canvas.addEventListener('pointerdown', function (e) {
      const rect = canvas.getBoundingClientRect();
      const vx = ((e.clientX - rect.left) / rect.width) * W;
      const vy = ((e.clientY - rect.top) / rect.height) * H;
      spawnSparks(vx, vy);
      if (window.BackstreetSFX) window.BackstreetSFX.playCoin();
      if (typeof onSparkCallback === 'function') onSparkCallback();
      if (prefersReducedMotion()) {
        drawFrame(true);
      }
    });

    function drawPixelFan(cx, cy, tick) {
      // Glowing amber PC fan inside dark tower case
      px(cx - 2, cy - 2, 5, 5, '#592910');
      px(cx - 1, cy - 1, 3, 3, '#E05A36');
      const phase = Math.floor(tick / 5) % 2;
      if (phase === 0) {
        px(cx, cy - 2, 1, 5, '#F4C430');
        px(cx - 2, cy, 5, 1, '#F4C430');
      } else {
        px(cx - 1, cy - 1, 1, 1, '#F4C430');
        px(cx + 1, cy - 1, 1, 1, '#F4C430');
        px(cx - 1, cy + 1, 1, 1, '#F4C430');
        px(cx + 1, cy + 1, 1, 1, '#F4C430');
        px(cx, cy, 1, 1, '#FFF3B8');
      }
    }

    function drawDualSense(x, y, bob) {
      const yy = y + bob;
      // Crisp 8-bit DualSense silhouette floating subtly
      px(x + 2, yy, 8, 2, '#F7F4E9');
      px(x + 1, yy + 1, 10, 4, '#F7F4E9');
      px(x, yy + 4, 3, 3, '#F7F4E9');
      px(x + 9, yy + 4, 3, 3, '#F7F4E9');
      // Center touchpad & lightbar
      px(x + 4, yy + 1, 4, 2, '#1B1D20');
      px(x + 4, yy + 1, 4, 1, '#4EC5F1');
      // Sticks & face buttons
      px(x + 2, yy + 3, 1, 1, '#111214');
      px(x + 9, yy + 3, 1, 1, '#E05A36');
      px(x + 8, yy + 2, 1, 1, '#39C97B');
    }

    function drawFrame(staticOnly) {
      const isAfterHours = document.body.classList.contains('after-hours');

      // 1. Matte Room Backdrop (Deep Arcade Obsidian + Subtle Dark Wall)
      px(0, 0, W, H, '#0E1013');
      px(0, 0, W, 56, isAfterHours ? '#141512' : '#121614');
      // Subtle architectural wall panels
      for (let wx = 12; wx < W; wx += 26) {
        px(wx, 4, 1, 52, 'rgba(247,244,233,0.04)');
      }
      // Matte studio floor with subtle perspective tile lines
      px(0, 56, W, 44, '#0D0E10');
      for (let fy = 60; fy < H; fy += 8) {
        px(0, fy, W, 1, 'rgba(247,244,233,0.03)');
      }

      // 2. Iconic Overhead Emerald LED Tube (just like Backstreet Studios interior!)
      const ledColor = isAfterHours ? '#F4C430' : '#39C97B';
      px(6, 7, 68, 2, ledColor);
      px(6, 9, 68, 2, isAfterHours ? 'rgba(244,196,48,0.18)' : 'rgba(57,201,123,0.16)');

      // After-Hours Wall Pixel Sign ("4AM")
      if (isAfterHours) {
        px(80, 5, 22, 9, '#1B1D20');
        px(80, 5, 22, 1, '#F4C430');
        px(80, 13, 22, 1, '#F4C430');
        // Tiny pixel "4AM" glyphs
        // 4
        px(83, 7, 1, 3, '#F4C430');
        px(83, 9, 3, 1, '#F4C430');
        px(85, 7, 1, 5, '#F4C430');
        // A
        px(88, 7, 3, 1, '#F4C430');
        px(88, 8, 1, 4, '#F4C430');
        px(90, 8, 1, 4, '#F4C430');
        px(89, 9, 1, 1, '#F4C430');
        // M
        px(93, 7, 1, 5, '#F4C430');
        px(94, 8, 1, 1, '#F4C430');
        px(95, 9, 1, 1, '#F4C430');
        px(96, 8, 1, 1, '#F4C430');
        px(97, 7, 1, 5, '#F4C430');
      }

      // 3. Left Zone: Overhead Amber-Lit PC Arena Shelf + Monitors
      px(4, 28, 66, 2, '#25282D'); // Shelf
      for (let i = 0; i < 3; i++) {
        const tx = 8 + i * 21;
        // PC Tower Chassis
        px(tx, 14, 16, 14, '#181A1E');
        px(tx, 14, 16, 1, '#2D3138');
        px(tx + 1, 15, 14, 12, '#0C0D10');
        // Warm amber glow halo inside case
        px(tx + 2, 16, 12, 10, 'rgba(244, 196, 48, 0.14)');
        drawPixelFan(tx + 5, 21, frame + i * 3);
        drawPixelFan(tx + 11, 21, frame + i * 5 + 2);

        // Desk & Gaming Monitor below shelf
        px(tx - 1, 35, 18, 11, '#23262C');
        const screenColors = ['#4EC5F1', '#39C97B', '#E05A36'];
        px(tx, 36, 16, 9, '#12161E');
        px(tx + 1, 37, 14, 7, screenColors[i]);
        // Animated scan bar / game horizon on monitor
        const barShift = (Math.floor(frame / 10) + i * 3) % 6;
        px(tx + 1, 37 + barShift, 14, 1, 'rgba(247,244,233,0.4)');
        px(tx + 2, 41, 5, 3, '#111214');
        // Monitor stand & desk
        px(tx + 7, 46, 2, 3, '#30343C');
        px(tx - 2, 49, 20, 2, '#1F2227');
        // Green Soul chair back silhouette
        px(tx + 3, 47, 10, 12, '#16181C');
        px(tx + 6, 49, 4, 2, '#39C97B'); // Green Soul emblem pixel!
      }

      // 4. Right Zone: Cozy PS5 4K Lounge (TV + Navy Loveseat + Yellow/Terracotta Beanbags)
      // Mounted 4K TV
      px(108, 14, 42, 24, '#25282D');
      px(110, 16, 38, 20, '#121826');
      // Animated sunset arcade city on 4K TV
      px(110, 16, 38, 10, '#1B2845');
      px(124, 19, 10, 7, '#F4C430'); // Retro sun
      px(110, 26, 38, 10, '#0E121B');
      // City silhouette skyline
      px(112, 22, 5, 14, '#181E2C');
      px(119, 20, 6, 16, '#1C2334');
      px(136, 21, 5, 15, '#181E2C');
      px(143, 23, 5, 13, '#1C2334');
      // Moving pixel car headlight streak on screen
      const carX = 111 + ((Math.floor(frame / 3)) % 34);
      px(carX, 32, 3, 1, '#E05A36');
      px(111 + ((34 - Math.floor(frame / 4)) % 34 + 34) % 34, 30, 2, 1, '#4EC5F1');

      // PS5 Console on shelf under TV
      px(121, 41, 16, 3, '#F7F4E9');
      px(122, 42, 14, 1, '#111214');
      px(124, 41, 10, 1, '#4EC5F1'); // PS5 blue glow strip

      // Plush Navy Loveseat
      px(112, 53, 32, 13, '#113054');
      px(112, 53, 32, 2, '#1B497D');
      px(110, 58, 4, 10, '#0D2542');
      px(142, 58, 4, 10, '#0D2542');
      px(114, 62, 28, 6, '#173E6B');

      // Vibrant Yellow & Terracotta Beanbags (iconic PS5_1.jpeg colors!)
      // Yellow beanbag (left of loveseat)
      px(106, 66, 12, 11, '#F4C430');
      px(108, 64, 8, 3, '#F4C430');
      px(108, 66, 3, 5, '#FFE074');
      // Terracotta beanbag (right foreground)
      px(138, 70, 14, 13, '#E05A36');
      px(140, 67, 10, 4, '#E05A36');
      px(141, 69, 4, 5, '#F27957');

      // Hovering 8-bit DualSense Controller icon above PS5 sofa
      const bob = Math.round(Math.sin(frame * 0.08) * 1.4);
      drawDualSense(123, 46, bob);

      // 5. Center Foreground: Glowing Emerald Billiard Table + Rolling Balls
      // Table shadow on floor
      px(37, 89, 70, 5, '#070809');
      // Table legs
      px(40, 86, 4, 6, '#261B15');
      px(100, 86, 4, 6, '#261B15');
      // Wooden rail chassis
      px(38, 57, 68, 31, '#5C3A24');
      px(39, 58, 66, 29, '#7A4F32');
      // Emerald billiard felt surface
      px(43, 61, 58, 23, '#1F8B54');
      px(44, 62, 56, 21, '#39C97B');
      // Overhead soft spotlight sheen on felt
      px(54, 65, 36, 15, 'rgba(247, 244, 233, 0.08)');
      // 6 pockets
      const pockets = [
        [42, 60],
        [71, 60],
        [99, 60],
        [42, 82],
        [71, 82],
        [99, 82]
      ];
      pockets.forEach(function (pt) {
        px(pt[0], pt[1], 3, 3, '#0B0C0E');
      });
      // Wooden cue resting along top rail
      px(46, 59, 42, 1, '#E6C28B');
      px(88, 59, 3, 1, '#4EC5F1'); // Chalked tip!

      // Stationary accent balls racked/near corner
      px(88, 66, 3, 3, '#E05A36');
      px(91, 69, 3, 3, '#F4C430');
      px(89, 73, 3, 3, '#2D5DA8');

      // Update & draw rolling Cue Ball + 8-Ball
      if (!staticOnly) {
        [cueBall, eightBall].forEach(function (b) {
          b.x += b.vx;
          b.y += b.vy;
          if (b.x <= tableBounds.minX || b.x >= tableBounds.maxX) b.vx *= -1;
          if (b.y <= tableBounds.minY || b.y >= tableBounds.maxY) b.vy *= -1;
        });
        // Simple elastic bounce if they touch
        const dx = eightBall.x - cueBall.x;
        const dy = eightBall.y - cueBall.y;
        if (dx * dx + dy * dy < 16) {
          const tmpVx = cueBall.vx;
          const tmpVy = cueBall.vy;
          cueBall.vx = eightBall.vx;
          cueBall.vy = eightBall.vy;
          eightBall.vx = tmpVx;
          eightBall.vy = tmpVy;
        }
      }

      // Draw cue ball (crisp Arcade Cream)
      px(cueBall.x, cueBall.y, 3, 3, '#F7F4E9');
      px(cueBall.x, cueBall.y + 3, 3, 1, 'rgba(0,0,0,0.35)');
      // Draw 8-ball (deep obsidian + crisp white dot)
      px(eightBall.x, eightBall.y, 3, 3, '#111214');
      px(eightBall.x + 1, eightBall.y + 1, 1, 1, '#F7F4E9');
      px(eightBall.x, eightBall.y + 3, 3, 1, 'rgba(0,0,0,0.35)');

      // 6. Floating Ambient Pixel Motes
      motes.forEach(function (m) {
        if (!staticOnly) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < 10) {
            m.y = 88;
            m.x = Math.random() * W;
          }
          if (m.x < 0) m.x = W;
          if (m.x > W) m.x = 0;
        }
        const alpha = 0.25 + 0.25 * Math.sin(frame * 0.05 + m.phase);
        px(
          m.x,
          m.y,
          1,
          1,
          isAfterHours
            ? 'rgba(244, 196, 48, ' + alpha.toFixed(2) + ')'
            : 'rgba(247, 244, 233, ' + (alpha * 0.65).toFixed(2) + ')'
        );
      });

      // 7. Interactive Click Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.05;
        s.life -= 1;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        px(s.x, s.y, s.size, s.size, s.color);
      }

      // Subtle CRT corner bracket markers
      px(3, 3, 4, 1, 'rgba(247,244,233,0.25)');
      px(3, 3, 1, 4, 'rgba(247,244,233,0.25)');
      px(W - 7, 3, 4, 1, 'rgba(247,244,233,0.25)');
      px(W - 4, 3, 1, 4, 'rgba(247,244,233,0.25)');
    }

    function loop() {
      frame += 1;
      drawFrame(false);
      rafId = requestAnimationFrame(loop);
    }

    if (prefersReducedMotion()) {
      drawFrame(true);
    } else {
      loop();
    }

    return {
      stop: function () {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  /* ------------------------------------------------------------------------
     2. Pixel-to-HD Photo Reveal Engine (24px -> 12px -> 5px -> HD ~420ms)
     ------------------------------------------------------------------------ */
  class PixelRevealEngine {
    constructor() {
      this.frames = new Set();
      this.hold8BitGallery = false;
      this.offscreen = document.createElement('canvas');
      this.offCtx = this.offscreen.getContext('2d');
      this.observer = null;
      this.initObserver();
    }

    initObserver() {
      if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const frameEl = entry.target;
              if (!frameEl.dataset.pixelRevealed) {
                frameEl.dataset.pixelRevealed = '1';
                this.animateToHD(frameEl, true);
              }
              this.observer.unobserve(frameEl);
            }
          });
        },
        { threshold: 0.16, rootMargin: '0px 0px -24px 0px' }
      );
    }

    register(frameEl) {
      if (!frameEl) return;
      const img = frameEl.querySelector('img');
      const canvas = frameEl.querySelector('.pixel-reveal-canvas');
      if (!img || !canvas) return;

      this.frames.add(frameEl);

      if (prefersReducedMotion()) {
        canvas.classList.add('is-hd');
        return;
      }

      const drawInitial = () => {
        if (!frameEl.dataset.pixelRevealed) {
          this.drawPixelated(frameEl, 24);
          canvas.classList.remove('is-hd');
        }
      };

      if (img.complete && img.naturalWidth > 0) {
        drawInitial();
      } else {
        img.addEventListener('load', drawInitial, { once: true });
      }

      if (this.observer) {
        this.observer.observe(frameEl);
      } else {
        this.animateToHD(frameEl, false);
      }
    }

    drawPixelated(frameEl, blockSize) {
      const img = frameEl.querySelector('img');
      const canvas = frameEl.querySelector('.pixel-reveal-canvas');
      if (!img || !canvas || !img.complete || img.naturalWidth === 0) return;

      const rect = frameEl.getBoundingClientRect();
      const dw = Math.max(120, Math.round(rect.width || 400));
      const dh = Math.max(90, Math.round(rect.height || 300));

      if (canvas.width !== dw || canvas.height !== dh) {
        canvas.width = dw;
        canvas.height = dh;
      }

      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      // Exact object-fit: cover crop calculation (honoring object-position: center 65% for Pool_6)
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = dw / dh;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      const focalY = img.classList.contains('focal-pool') ? 0.65 : 0.5;

      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) * 0.5;
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sh) * focalY;
      }

      const smallW = Math.max(6, Math.round(dw / blockSize));
      const smallH = Math.max(6, Math.round(dh / blockSize));

      this.offscreen.width = smallW;
      this.offscreen.height = smallH;
      this.offCtx.imageSmoothingEnabled = true;
      this.offCtx.clearRect(0, 0, smallW, smallH);
      this.offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, smallW, smallH);

      ctx.clearRect(0, 0, dw, dh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.offscreen, 0, 0, smallW, smallH, 0, 0, dw, dh);
    }

    animateToHD(frameEl, withSound) {
      if (!frameEl) return;
      const img = frameEl.querySelector('img');
      const canvas = frameEl.querySelector('.pixel-reveal-canvas');
      if (!img || !canvas) return;

      if (prefersReducedMotion()) {
        canvas.classList.add('is-hd');
        return;
      }

      // Cancel any prior timer chain for this frame
      if (frameEl._pixelTimers) {
        frameEl._pixelTimers.forEach(clearTimeout);
      }
      frameEl._pixelTimers = [];

      const run = () => {
        if (this.hold8BitGallery && frameEl.closest('#gallery')) {
          this.drawPixelated(frameEl, 14);
          canvas.classList.remove('is-hd');
          return;
        }

        const steps = [
          { delay: 0, block: 24 },
          { delay: 115, block: 12 },
          { delay: 235, block: 5 }
        ];

        canvas.classList.remove('is-hd');
        if (withSound && window.BackstreetSFX) {
          window.BackstreetSFX.playDecode();
        }

        steps.forEach((step) => {
          const tid = setTimeout(() => {
            this.drawPixelated(frameEl, step.block);
          }, step.delay);
          frameEl._pixelTimers.push(tid);
        });

        const endId = setTimeout(() => {
          canvas.classList.add('is-hd');
        }, 390);
        frameEl._pixelTimers.push(endId);
      };

      if (img.complete && img.naturalWidth > 0) {
        run();
      } else {
        img.addEventListener('load', run, { once: true });
      }
    }

    setGallery8BitMode(enabled) {
      this.hold8BitGallery = Boolean(enabled);
      const galleryFrames = document.querySelectorAll('#gallery .pixel-media-target');
      galleryFrames.forEach((frameEl) => {
        const canvas = frameEl.querySelector('.pixel-reveal-canvas');
        if (!canvas) return;
        if (this.hold8BitGallery && !prefersReducedMotion()) {
          if (frameEl._pixelTimers) frameEl._pixelTimers.forEach(clearTimeout);
          this.drawPixelated(frameEl, 14);
          canvas.classList.remove('is-hd');
        } else {
          this.animateToHD(frameEl, true);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Spinning 3D Pixel-Dot Churchgate Radar Globe (18.93° N, 72.82° E)
     ------------------------------------------------------------------------ */
  function initChurchgateRadar(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const S = 98; // crisp virtual pixel grid scaled cleanly 2x
    canvas.width = S;
    canvas.height = S;
    ctx.imageSmoothingEnabled = false;

    const cx = S / 2;
    const cy = S / 2;
    const R = 36;

    // Precompute latitude & longitude wireframe dots
    const spherePoints = [];
    for (let lat = -75; lat <= 75; lat += 15) {
      const phi = (lat * Math.PI) / 180;
      const ringRadius = Math.cos(phi);
      const step = Math.max(12, Math.round(18 / Math.max(0.25, ringRadius)));
      for (let lon = 0; lon < 360; lon += step) {
        const theta = (lon * Math.PI) / 180;
        spherePoints.push({
          x: Math.cos(phi) * Math.sin(theta),
          y: -Math.sin(phi),
          z: Math.cos(phi) * Math.cos(theta),
          isEquator: lat === 0
        });
      }
    }

    // Mumbai pin coordinates: 18.9322° N, 72.8264° E
    const mumbaiLat = (18.9322 * Math.PI) / 180;
    const mumbaiLon = (72.8264 * Math.PI) / 180;
    const mumbaiBase = {
      x: Math.cos(mumbaiLat) * Math.sin(mumbaiLon),
      y: -Math.sin(mumbaiLat),
      z: Math.cos(mumbaiLat) * Math.cos(mumbaiLon)
    };

    const tiltX = (18 * Math.PI) / 180;
    const cosTilt = Math.cos(tiltX);
    const sinTilt = Math.sin(tiltX);

    // Start angled so Mumbai is front-and-center on load
    let rotY = -mumbaiLon + 0.15;
    let tick = 0;

    function project(pt, angleY) {
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const rx = pt.x * cosY + pt.z * sinY;
      const rz1 = -pt.x * sinY + pt.z * cosY;
      const ry = pt.y * cosTilt - rz1 * sinTilt;
      const rz = pt.y * sinTilt + rz1 * cosTilt;
      return {
        sx: Math.round(cx + rx * R),
        sy: Math.round(cy + ry * R),
        z: rz
      };
    }

    function draw() {
      ctx.fillStyle = '#0D0F12';
      ctx.fillRect(0, 0, S, S);

      // Subtle radar crosshair & outer target ring pixels
      ctx.fillStyle = 'rgba(78, 197, 241, 0.14)';
      ctx.fillRect(cx, 5, 1, S - 10);
      ctx.fillRect(5, cy, S - 10, 1);

      // Outer dashed pixel radar orbit
      for (let a = 0; a < 36; a++) {
        if (a % 3 === 0) continue;
        const rad = (a * Math.PI * 2) / 36;
        const ox = Math.round(cx + Math.cos(rad) * (R + 6));
        const oy = Math.round(cy + Math.sin(rad) * (R + 6));
        ctx.fillStyle = 'rgba(78, 197, 241, 0.28)';
        ctx.fillRect(ox, oy, 1, 1);
      }

      // Draw globe dots sorted back-to-front visually via brightness
      for (let i = 0; i < spherePoints.length; i++) {
        const p = project(spherePoints[i], rotY);
        if (p.z < -0.15) {
          ctx.fillStyle = 'rgba(78, 197, 241, 0.16)';
          ctx.fillRect(p.sx, p.sy, 1, 1);
        } else {
          const alpha = (0.35 + ((p.z + 0.15) / 1.15) * 0.65).toFixed(2);
          ctx.fillStyle = spherePoints[i].isEquator
            ? 'rgba(247, 244, 233, ' + alpha + ')'
            : 'rgba(78, 197, 241, ' + alpha + ')';
          ctx.fillRect(p.sx, p.sy, p.z > 0.65 ? 2 : 1, 1);
        }
      }

      // Pulsing Mumbai / Churchgate Beacon (#F4C430)
      const pin = project(mumbaiBase, rotY);
      const pulsePhase = tick % 48;
      if (pin.z > -0.05) {
        // Expanding square radar ping around Churchgate
        const ring = Math.floor(pulsePhase / 6);
        if (ring > 0 && ring < 7) {
          const ringAlpha = Math.max(0.1, 1 - ring / 7).toFixed(2);
          ctx.strokeStyle = 'rgba(244, 196, 48, ' + ringAlpha + ')';
          ctx.lineWidth = 1;
          ctx.strokeRect(pin.sx - ring, pin.sy - ring, ring * 2 + 1, ring * 2 + 1);
        }
        // Bright gold pixel core
        ctx.fillStyle = '#F4C430';
        ctx.fillRect(pin.sx - 1, pin.sy - 1, 3, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(pin.sx, pin.sy, 1, 1);
      } else {
        // Dimmed indicator while orbiting far side
        ctx.fillStyle = 'rgba(244, 196, 48, 0.35)';
        ctx.fillRect(pin.sx, pin.sy, 2, 2);
      }

      // Corner telemetry ticks
      ctx.fillStyle = '#F4C430';
      ctx.fillRect(3, 3, 4, 1);
      ctx.fillRect(3, 3, 1, 4);
      ctx.fillRect(S - 7, S - 4, 4, 1);
      ctx.fillRect(S - 4, S - 7, 1, 4);
    }

    function animate() {
      rotY += 0.009;
      tick += 1;
      draw();
      requestAnimationFrame(animate);
    }

    if (prefersReducedMotion()) {
      draw();
    } else {
      animate();
    }
  }

  window.BackstreetPixelArt = {
    initHeroLounge,
    PixelRevealEngine,
    initChurchgateRadar
  };
})();
