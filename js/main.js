/* ==========================================================================
   Backstreet Studios — Main Interactive Controller
   IST Clock & After-Hours Mode, Pac-Man Scroll Rail, Text Scramble,
   Zone Card Switchers, Games Shelf, Gallery + CRT Lightbox, WhatsApp Builder
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.BACKSTREET_DATA;
  const SFX = window.BackstreetSFX;
  const PIXEL = window.BackstreetPixelArt;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     IST Time Helpers (Strictly Asia/Kolkata)
     ------------------------------------------------------------------------ */
  function getISTParts() {
    const now = new Date();
    try {
      const fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      const map = {};
      fmt.formatToParts(now).forEach(function (p) {
        map[p.type] = p.value;
      });
      return {
        hour: parseInt(map.hour, 10) % 24,
        minute: parseInt(map.minute, 10),
        isoDate: map.year + '-' + map.month + '-' + map.day
      };
    } catch (_err) {
      return {
        hour: now.getHours(),
        minute: now.getMinutes(),
        isoDate: now.toISOString().slice(0, 10)
      };
    }
  }

  /* ------------------------------------------------------------------------
     Text-Scramble Decode Reveal (Hero Headline, completes < 0.7s)
     Safe to re-invoke on CRT power-on replay or skip without timer collisions.
     ------------------------------------------------------------------------ */
  let scrambleTimers = [];

  function runHeroTextScramble() {
    const lines = Array.from(document.querySelectorAll('[data-scramble]'));
    if (!lines.length) return;

    scrambleTimers.forEach(function (id) {
      clearTimeout(id);
      clearInterval(id);
    });
    scrambleTimers = [];

    if (prefersReducedMotion()) {
      lines.forEach(function (el) {
        el.textContent = el.dataset.scramble;
      });
      return;
    }

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#*%+';
    lines.forEach(function (el, lineIdx) {
      const finalText = el.dataset.scramble;
      const startDelay = lineIdx * 75;
      const totalSteps = 10;
      let step = 0;

      const tId = setTimeout(function () {
        const iId = setInterval(function () {
          step += 1;
          const revealCount = Math.floor((step / totalSteps) * finalText.length);
          let out = '';
          for (let i = 0; i < finalText.length; i++) {
            const ch = finalText[i];
            if (ch === ' ' || i < revealCount) {
              out += ch;
            } else {
              out += chars[Math.floor(Math.random() * chars.length)];
            }
          }
          el.textContent = out;
          if (step >= totalSteps) {
            clearInterval(iId);
            el.textContent = finalText;
          }
        }, 28);
        scrambleTimers.push(iId);
      }, startDelay);
      scrambleTimers.push(tId);
    });
  }

  /* ------------------------------------------------------------------------
     CRT Power-On Boot, Manual Reboot (⏻) & After-Hours Channel-Switch Engine
     ------------------------------------------------------------------------ */
  function createCrtController() {
    const BOOT_SESSION_KEY = 'backstreet_crt_booted';
    const overlay = document.getElementById('crt-boot-overlay');
    let activeMode = null; // null | 'boot' | 'poweroff' | 'switch'
    let timers = [];
    let endListener = null;
    let skipCleanup = null;

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
      if (endListener && overlay) {
        overlay.removeEventListener('animationend', endListener);
        endListener = null;
      }
      if (skipCleanup) {
        skipCleanup();
        skipCleanup = null;
      }
    }

    function resetOverlay() {
      clearTimers();
      activeMode = null;
      if (!overlay) return;
      overlay.classList.remove(
        'is-preboot',
        'is-booting',
        'is-powering-off',
        'is-switching',
        'tint-amber',
        'tint-blue'
      );
      overlay.hidden = true;
    }

    function markBootedInSession() {
      try {
        sessionStorage.setItem(BOOT_SESSION_KEY, '1');
      } catch (_err) {
        // Storage unavailable
      }
    }

    function hasBootedInSession() {
      try {
        return sessionStorage.getItem(BOOT_SESSION_KEY) === '1';
      } catch (_err) {
        return false;
      }
    }

    function attachSkipHandlers(onSkip) {
      function handleKey(e) {
        if (e.key === 'Escape' || e.code === 'Space' || e.key === ' ') {
          e.preventDefault();
          onSkip();
        }
      }
      function handlePointer() {
        onSkip();
      }
      window.addEventListener('keydown', handleKey, true);
      window.addEventListener('pointerdown', handlePointer, true);
      skipCleanup = function () {
        window.removeEventListener('keydown', handleKey, true);
        window.removeEventListener('pointerdown', handlePointer, true);
      };
    }

    function runPowerOn(options) {
      const opts = options || {};
      if (!overlay || prefersReducedMotion()) {
        resetOverlay();
        runHeroTextScramble();
        return;
      }

      clearTimers();
      activeMode = 'boot';
      overlay.classList.remove(
        'is-preboot',
        'is-booting',
        'is-powering-off',
        'is-switching',
        'tint-amber',
        'tint-blue'
      );
      overlay.classList.add('tint-blue');
      overlay.hidden = false;
      void overlay.offsetWidth;
      overlay.classList.add('is-booting');

      if (opts.withAudio && SFX) {
        SFX.playCrtBoot();
      }

      // Trigger Hero Text-Scramble Decode right as CRT bloom settles (~450ms)
      timers.push(
        setTimeout(function () {
          runHeroTextScramble();
        }, 450)
      );

      // Allow instant dismiss on click/tap or Escape/Space during opening boot
      if (opts.allowSkip) {
        attachSkipHandlers(function () {
          if (activeMode !== 'boot') return;
          resetOverlay();
          runHeroTextScramble();
        });
      }

      endListener = function (e) {
        if (e.target === overlay && e.animationName === 'crtOverlayHandoff') {
          resetOverlay();
        }
      };
      overlay.addEventListener('animationend', endListener);

      // Guaranteed cleanup fallback
      timers.push(setTimeout(resetOverlay, 800));
    }

    function runInitialSessionBoot() {
      if (prefersReducedMotion()) {
        resetOverlay();
        runHeroTextScramble();
        return;
      }

      if (hasBootedInSession()) {
        resetOverlay();
        runHeroTextScramble();
        return;
      }

      markBootedInSession();
      // Initial page-load boot stays silent (respecting browser autoplay rules)
      runPowerOn({ withAudio: false, allowSkip: true });
    }

    function replayPowerCycle() {
      if (activeMode) return;
      if (!overlay || prefersReducedMotion()) return;

      clearTimers();
      activeMode = 'poweroff';
      overlay.classList.remove(
        'is-preboot',
        'is-booting',
        'is-powering-off',
        'is-switching',
        'tint-amber',
        'tint-blue'
      );
      overlay.classList.add('tint-blue');
      overlay.hidden = false;
      void overlay.offsetWidth;
      overlay.classList.add('is-powering-off');

      // 160ms CRT power-off collapse immediately followed by full 750ms power-on boot
      timers.push(
        setTimeout(function () {
          runPowerOn({ withAudio: true, allowSkip: true });
        }, 160)
      );
    }

    function runChannelSwitch(enteringAfterHours, onMidpointSwap) {
      if (activeMode) return false;
      if (!overlay || prefersReducedMotion()) {
        if (typeof onMidpointSwap === 'function') onMidpointSwap();
        return true;
      }

      clearTimers();
      activeMode = 'switch';
      overlay.classList.remove(
        'is-preboot',
        'is-booting',
        'is-powering-off',
        'is-switching',
        'tint-amber',
        'tint-blue'
      );
      overlay.classList.add(enteringAfterHours ? 'tint-amber' : 'tint-blue');
      overlay.hidden = false;
      void overlay.offsetWidth;
      overlay.classList.add('is-switching');

      // Exact midpoint swap while screen is collapsed (~150ms) + synced static audio
      timers.push(
        setTimeout(function () {
          if (SFX) SFX.playChannelSwitch();
          if (typeof onMidpointSwap === 'function') onMidpointSwap();
        }, 150)
      );

      endListener = function (e) {
        if (e.target === overlay && e.animationName === 'crtChannelOverlay') {
          resetOverlay();
        }
      };
      overlay.addEventListener('animationend', endListener);

      // Guaranteed cleanup fallback (380ms total sequence)
      timers.push(setTimeout(resetOverlay, 415));
      return true;
    }

    return {
      runInitialSessionBoot,
      replayPowerCycle,
      runChannelSwitch,
      isAnimating: function () {
        return activeMode !== null;
      }
    };
  }

  /* ------------------------------------------------------------------------
     IST Status Pill + Hero Eyebrow + After-Hours Easter Egg
     ------------------------------------------------------------------------ */
  function initClockAndAfterHours(crt) {
    const statusPill = document.getElementById('ist-status-pill');
    const statusText = document.getElementById('ist-status-text');
    const heroEyebrowText = document.getElementById('hero-eyebrow-text');
    const afterHoursBtn = document.getElementById('hud-afterhours-btn');

    let manualAfterHours = null; // null = auto IST; true/false = manual override

    function applyStatus() {
      const ist = getISTParts();
      const autoAfterHours = ist.hour === 23 || ist.hour < 4;
      const isOpen = ist.hour >= 12 || ist.hour < 4;
      const isAfterHours = manualAfterHours !== null ? manualAfterHours : autoAfterHours;

      document.body.classList.toggle('after-hours', isAfterHours);
      if (afterHoursBtn) {
        afterHoursBtn.setAttribute('aria-pressed', String(isAfterHours));
      }

      if (statusPill && statusText) {
        if (isAfterHours) {
          statusPill.dataset.state = 'after-hours';
          statusText.innerHTML = '☾ AFTER-HOURS <span class="status-text-long">• TIL 4 AM</span>';
        } else if (isOpen) {
          statusPill.dataset.state = 'open';
          statusText.innerHTML = 'OPEN NOW <span class="status-text-long">• TIL 4 AM</span>';
        } else {
          statusPill.dataset.state = 'closed';
          statusText.innerHTML = 'OPENS AT 12 PM <span class="status-text-long">• IST</span>';
        }
      }

      if (heroEyebrowText) {
        if (isAfterHours) {
          heroEyebrowText.textContent = 'CHURCHGATE A4 EXIT • NIGHT-OWL SHIFT';
        } else if (ist.hour >= 17 && ist.hour < 23) {
          heroEyebrowText.textContent = 'CHURCHGATE A4 EXIT • POST-LECTURE PRIME TIME';
        } else if (ist.hour >= 12 && ist.hour < 17) {
          heroEyebrowText.textContent = 'CHURCHGATE A4 EXIT • AFTERNOON WARM-UP';
        } else {
          heroEyebrowText.textContent = 'CHURCHGATE A4 EXIT • OPENS DAILY AT 12 PM';
        }
      }
    }

    function triggerAfterHoursChannelSwitch() {
      if (crt && crt.isAnimating()) return;
      const currentlyActive = document.body.classList.contains('after-hours');
      const nextState = !currentlyActive;

      const commitToggle = function () {
        manualAfterHours = nextState;
        applyStatus();
        window.dispatchEvent(new CustomEvent('backstreet:afterhours-change'));
      };

      if (crt) {
        crt.runChannelSwitch(nextState, commitToggle);
      } else {
        commitToggle();
        if (SFX) SFX.playClick();
      }
    }

    if (afterHoursBtn) {
      afterHoursBtn.addEventListener('click', triggerAfterHoursChannelSwitch);
    }

    if (statusPill) {
      statusPill.addEventListener('click', triggerAfterHoursChannelSwitch);
    }

    applyStatus();
    setInterval(applyStatus, 60000);
  }

  /* ------------------------------------------------------------------------
     Bottom-Left Collapsible Arcade HUD Drawer (SFX, Play, 4AM, CRT Power)
     ------------------------------------------------------------------------ */
  function initArcadeHUD(crt) {
    const hudRoot = document.getElementById('arcade-hud');
    const drawerToggle = document.getElementById('hud-drawer-toggle');
    const drawerTray = document.getElementById('arcade-hud-tray');
    const sfxBtn = document.getElementById('hud-sfx-btn');
    const sfxIcon = document.getElementById('hud-sfx-icon');
    const sfxLabel = document.getElementById('hud-sfx-label');
    const playBtn = document.getElementById('hud-play-btn');
    const powerBtn = document.getElementById('hud-crt-power-btn');

    function setHudOpen(open) {
      if (!hudRoot || !drawerToggle || !drawerTray) return;
      hudRoot.classList.toggle('is-open', open);
      drawerToggle.setAttribute('aria-expanded', String(open));
      drawerTray.hidden = !open;
    }

    if (drawerToggle) {
      drawerToggle.addEventListener('click', function () {
        const nextOpen = drawerToggle.getAttribute('aria-expanded') !== 'true';
        setHudOpen(nextOpen);
        if (SFX) SFX.playClick();
      });
    }

    // Collapse HUD drawer when clicking outside or pressing Escape
    document.addEventListener('pointerdown', function (e) {
      if (!hudRoot || !hudRoot.classList.contains('is-open')) return;
      if (!hudRoot.contains(e.target)) {
        setHudOpen(false);
      }
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hudRoot && hudRoot.classList.contains('is-open')) {
        setHudOpen(false);
      }
    });

    const iconMuted =
      '<svg viewBox="0 0 12 12" width="14" height="14" shape-rendering="crispEdges">' +
      '<rect x="1" y="4" width="3" height="4" fill="currentColor" />' +
      '<rect x="4" y="3" width="1" height="6" fill="currentColor" />' +
      '<rect x="5" y="2" width="1" height="8" fill="currentColor" />' +
      '<rect x="8" y="4" width="1" height="1" fill="#E05A36" />' +
      '<rect x="9" y="5" width="1" height="2" fill="#E05A36" />' +
      '<rect x="10" y="4" width="1" height="1" fill="#E05A36" />' +
      '<rect x="8" y="7" width="1" height="1" fill="#E05A36" />' +
      '<rect x="10" y="7" width="1" height="1" fill="#E05A36" />' +
      '</svg>';

    const iconActive =
      '<svg viewBox="0 0 12 12" width="14" height="14" shape-rendering="crispEdges">' +
      '<rect x="1" y="4" width="3" height="4" fill="currentColor" />' +
      '<rect x="4" y="3" width="1" height="6" fill="currentColor" />' +
      '<rect x="5" y="2" width="1" height="8" fill="currentColor" />' +
      '<rect x="8" y="4" width="1" height="4" fill="#39C97B" />' +
      '<rect x="10" y="2" width="1" height="8" fill="#39C97B" />' +
      '</svg>';

    if (sfxBtn && SFX) {
      sfxBtn.addEventListener('click', function () {
        const on = SFX.toggle();
        sfxBtn.setAttribute('aria-pressed', String(on));
        if (sfxIcon) sfxIcon.innerHTML = on ? iconActive : iconMuted;
        if (sfxLabel) {
          sfxLabel.innerHTML = on
            ? 'SFX<span class="hud-label-optional"> ON</span>'
            : 'SFX<span class="hud-label-optional"> OFF</span>';
        }
      });
    }

    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (SFX) SFX.playClick();
        setHudOpen(false);
        const arcadeEl = document.getElementById('arcade');
        if (arcadeEl) arcadeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (powerBtn && crt) {
      powerBtn.addEventListener('click', function () {
        setHudOpen(false);
        crt.replayPowerCycle();
      });
    }

    // Intentional click-only UI synth trigger (zero hover beeps)
    document.addEventListener('click', function (e) {
      if (!SFX || !SFX.isEnabled()) return;
      if (e.target.closest('[data-sfx="click"]')) {
        SFX.playClick();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Nav Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById('nav-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '×' : '≡';
    }

    toggle.addEventListener('click', function () {
      setOpen(drawer.hidden);
      if (SFX) SFX.playClick();
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
        if (SFX) SFX.playClick();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Hero RPG Speech Bubble Cycler + Pixel Lounge Scene
     ------------------------------------------------------------------------ */
  function initHeroScene() {
    const canvas = document.getElementById('hero-pixel-canvas');
    const bubbleEl = document.getElementById('rpg-speech-bubble');
    const textEl = document.getElementById('rpg-speech-text');
    let idx = 0;

    function nextSpeechLine(resetToZero) {
      const pool = document.body.classList.contains('after-hours')
        ? DATA.SPEECH_LINES.afterHours
        : DATA.SPEECH_LINES.regular;
      idx = resetToZero ? 0 : (idx + 1) % pool.length;
      if (textEl) textEl.textContent = pool[idx];
      if (bubbleEl) {
        bubbleEl.classList.remove('is-popping');
        void bubbleEl.offsetWidth;
        bubbleEl.classList.add('is-popping');
      }
    }

    if (PIXEL && canvas) {
      PIXEL.initHeroLounge(canvas, function () {
        nextSpeechLine(false);
      });
    }

    window.addEventListener('backstreet:afterhours-change', function () {
      nextSpeechLine(true);
    });

    nextSpeechLine(true);

    setInterval(function () {
      nextSpeechLine(false);
    }, 4600);
  }

  /* ------------------------------------------------------------------------
     Right-Edge Pac-Man Scroll Rail & Active Navbar Sync
     ------------------------------------------------------------------------ */
  function initPacManScrollRail() {
    const chomper = document.getElementById('pacman-chomper');
    const nodes = Array.from(document.querySelectorAll('.rail-node'));
    const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
    const sections = nodes
      .map(function (btn) {
        return document.getElementById(btn.dataset.railTarget);
      })
      .filter(Boolean);

    if (!sections.length) return;

    nodes.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = document.getElementById(btn.dataset.railTarget);
        if (target) {
          if (SFX) SFX.playClick();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    let lastChompBucket = -1;
    let ticking = false;

    function updateScrollRail() {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, scrollY / docHeight));

      // Compute exact Pac-Man Y along the node centers
      if (chomper && nodes.length >= 2) {
        const firstTop = nodes[0].offsetTop;
        const lastTop = nodes[nodes.length - 1].offsetTop;
        const pacY = firstTop + progress * (lastTop - firstTop);
        chomper.style.setProperty('--pac-y', Math.round(pacY) + 'px');

        // Animate chomping mouth cleanly in sync with scroll travel
        const bucket = Math.floor(scrollY / 42);
        if (bucket !== lastChompBucket) {
          lastChompBucket = bucket;
          chomper.classList.toggle('is-closed', bucket % 2 === 1);
        }
      }

      // Determine active level section
      const probeY = scrollY + window.innerHeight * 0.34;
      let activeIdx = 0;
      sections.forEach(function (sec, i) {
        if (sec.offsetTop <= probeY) {
          activeIdx = i;
        }
      });

      nodes.forEach(function (btn, i) {
        btn.classList.toggle('is-eaten', i < activeIdx);
        btn.classList.toggle('is-active', i === activeIdx);
      });

      const activeId = sections[activeIdx].id;
      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.dataset.navTarget === activeId);
      });
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateScrollRail);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateScrollRail);
    updateScrollRail();
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer + Zone Card Fan-Out + Rolling 5.0 ★ Counter
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const items = Array.from(document.querySelectorAll('.reveal-item'));
    const fanGrid = document.getElementById('zone-fan-grid');
    const ratingEl = document.getElementById('rating-counter');

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      if (fanGrid) fanGrid.classList.add('is-fanned');
      if (ratingEl) ratingEl.textContent = '5.0';
      return;
    }

    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 60px 0px' }
    );

    items.forEach(function (el) {
      revealObserver.observe(el);
    });

    if (fanGrid) {
      const fanObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              fanGrid.classList.add('is-fanned');
              fanObserver.unobserve(fanGrid);
            }
          });
        },
        { threshold: 0.18 }
      );
      fanObserver.observe(fanGrid);
    }

    if (ratingEl) {
      let counted = false;
      const ratingObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !counted) {
              counted = true;
              let start = null;
              const dur = 520;
              let done = false;
              const finishRating = () => {
                done = true;
                ratingEl.textContent = '5.0';
              };
              function tick(now) {
                if (done) return;
                if (start === null) start = now;
                const t = Math.max(0, Math.min(1, (now - start) / dur));
                const eased = 1 - Math.pow(1 - t, 3);
                ratingEl.textContent = (eased * 5.0).toFixed(1);
                if (t < 1) requestAnimationFrame(tick);
                else finishRating();
              }
              requestAnimationFrame(tick);
              setTimeout(finishRating, dur + 60);
              ratingObserver.unobserve(ratingEl);
            }
          });
        },
        { threshold: 0.4 }
      );
      ratingObserver.observe(ratingEl);
    }
  }

  /* ------------------------------------------------------------------------
     Level 02: Zone Cards (Pixel-to-HD + Photo Dot Switchers + Calculator Jump)
     ------------------------------------------------------------------------ */
  function initZoneCards(pixelReveal, calculator) {
    const zoneMap = {};
    DATA.ZONES.forEach(function (z) {
      zoneMap[z.id] = z;
    });

    // Register initial zone media frames with Pixel-to-HD Engine
    document.querySelectorAll('#zones .pixel-media-target').forEach(function (frame) {
      pixelReveal.register(frame);
    });

    // Photo dot switchers for PC_1-4 and PS5_1-3
    document.querySelectorAll('[data-zone-switch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const zoneId = btn.dataset.zoneSwitch;
        const idx = parseInt(btn.dataset.photoIdx, 10) || 0;
        const zone = zoneMap[zoneId];
        if (!zone || !zone.photos[idx]) return;

        const photo = zone.photos[idx];
        const frame = document.querySelector('[data-zone-frame="' + zoneId + '"]');
        const codeEl = document.querySelector('[data-zone-code="' + zoneId + '"]');
        if (!frame) return;

        const img = frame.querySelector('img');
        if (img) {
          img.src = photo.src;
          img.alt = photo.alt;
          img.classList.toggle('focal-pool', Boolean(photo.focalPool));
        }
        if (codeEl) codeEl.textContent = photo.code;

        // Update active dot
        const dotsWrap = btn.parentElement;
        if (dotsWrap) {
          dotsWrap.querySelectorAll('.pixel-dot-btn').forEach(function (d) {
            d.classList.toggle('is-active', d === btn);
          });
        }

        if (SFX) SFX.playTick();
        pixelReveal.animateToHD(frame, true);
      });
    });

    // Playful 8-BIT replay trigger per zone card
    document.querySelectorAll('[data-replay-zone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const frame = document.querySelector('[data-zone-frame="' + btn.dataset.replayZone + '"]');
        if (frame) {
          if (SFX) SFX.playClick();
          pixelReveal.animateToHD(frame, true);
        }
      });
    });

    // "ESTIMATE THIS ZONE ▶" jumps directly into SPLIT_BILL.APP pre-loaded
    document.querySelectorAll('[data-estimate-zone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const zoneId = btn.dataset.estimateZone;
        if (calculator) calculator.setZone(zoneId);
        if (SFX) SFX.playClick();
        const calcWin = document.getElementById('split-bill-app');
        if (calcWin) {
          calcWin.scrollIntoView({ behavior: 'smooth', block: 'center' });
          pulseWindow(calcWin);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Level 03: GAMES_LIB.SYS Interactive Terminal Directory
     ------------------------------------------------------------------------ */
  function initGamesShelf(onRequestPreload) {
    const dirEl = document.getElementById('games-directory');
    const countEl = document.getElementById('games-count-readout');
    const filterBtns = Array.from(document.querySelectorAll('[data-game-filter]'));
    const preloadBtn = document.getElementById('request-preload-btn');
    if (!dirEl) return;

    function renderGames(filter) {
      const target = String(filter || 'ALL').trim().toUpperCase();
      const list = DATA.GAMES_LIBRARY.filter(function (game) {
        if (target === 'ALL') return true;
        if (target === 'CO-OP') return Boolean(game.coop);
        const platforms = (game.platforms || []).map(function (p) {
          return String(p).trim().toUpperCase();
        });
        return platforms.indexOf(target) !== -1;
      });

      if (countEl) {
        countEl.textContent = list.length + (list.length === 1 ? ' TITLE READY' : ' TITLES READY');
      }

      dirEl.innerHTML = list
        .map(function (g) {
          const tags = g.platforms
            .map(function (p) {
              return (
                '<span class="platform-tag tag-' +
                p.toLowerCase() +
                '">' +
                p +
                '</span>'
              );
            })
            .join('');
          const coopTag = g.coop ? '<span class="platform-tag tag-coop">CO-OP</span>' : '';
          const star = g.featured ? '<span class="game-star" title="Featured">★</span>' : '';
          return (
            '<div class="game-row' +
            (g.featured ? ' is-featured' : '') +
            '">' +
            '<span class="game-title-wrap">' +
            star +
            '<span class="game-name">' +
            g.title +
            '</span>' +
            '</span>' +
            '<span class="game-meta-tags">' +
            tags +
            coopTag +
            '</span>' +
            '</div>'
          );
        })
        .join('');
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderGames(btn.dataset.gameFilter);
        if (SFX) SFX.playTick();
      });
    });

    if (preloadBtn) {
      preloadBtn.addEventListener('click', function () {
        if (SFX) SFX.playClick();
        onRequestPreload();
      });
    }

    renderGames('ALL');
  }

  /* ------------------------------------------------------------------------
     Level 04: Pixel-to-HD Gallery + Keyboard-Navigable HD CRT Lightbox
     ------------------------------------------------------------------------ */
  function initGalleryAndLightbox(pixelReveal) {
    const grid = document.getElementById('gallery-grid');
    const filterBtns = Array.from(document.querySelectorAll('[data-gallery-filter]'));
    const toggle8BitBtn = document.getElementById('gallery-8bit-toggle');

    const lightbox = document.getElementById('crt-lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbFilename = document.getElementById('lightbox-filename');
    const lbCaption = document.getElementById('lightbox-caption');
    const lbCounter = document.getElementById('lightbox-counter');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    if (!grid) return;

    let visibleItems = DATA.GALLERY_ITEMS.slice();
    let currentLightboxIdx = 0;

    function buildGallery() {
      grid.innerHTML = DATA.GALLERY_ITEMS.map(function (item, idx) {
        const orientationAttr = item.orientation
          ? '" data-orientation="' + item.orientation
          : '';
        return (
          '<button type="button" class="gallery-item" data-slot="' +
          item.slot +
          '" data-category="' +
          item.category +
          orientationAttr +
          '" data-gallery-idx="' +
          idx +
          '">' +
          '<div class="gallery-photo-box pixel-media-target">' +
          '<img src="' +
          item.src +
          '" alt="' +
          item.alt +
          '"' +
          (item.focalPool ? ' class="focal-pool"' : '') +
          ' loading="lazy">' +
          '<canvas class="pixel-reveal-canvas" aria-hidden="true"></canvas>' +
          '</div>' +
          '<div class="gallery-caption-bar">' +
          '<span class="gallery-filename">' +
          item.filename +
          '</span>' +
          '<span class="gallery-meta">' +
          item.zoneLabel +
          '</span>' +
          '</div>' +
          '</button>'
        );
      }).join('');

      grid.querySelectorAll('.pixel-media-target').forEach(function (frame) {
        pixelReveal.register(frame);
      });

      grid.querySelectorAll('.gallery-item').forEach(function (card) {
        card.addEventListener('click', function () {
          const id = parseInt(card.dataset.galleryIdx, 10);
          const item = DATA.GALLERY_ITEMS[id];
          const visIdx = visibleItems.indexOf(item);
          openLightbox(visIdx >= 0 ? visIdx : 0);
        });
      });
    }

    function applyFilter(cat) {
      grid.dataset.filter = cat;
      visibleItems = DATA.GALLERY_ITEMS.filter(function (item) {
        return cat === 'all' || item.category === cat;
      });

      grid.querySelectorAll('.gallery-item').forEach(function (card) {
        const show = cat === 'all' || card.dataset.category === cat;
        card.hidden = !show;
        if (show) {
          const frame = card.querySelector('.pixel-media-target');
          if (frame) {
            requestAnimationFrame(function () {
              pixelReveal.animateToHD(frame, false);
            });
          }
        }
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        applyFilter(btn.dataset.galleryFilter);
        if (SFX) SFX.playTick();
      });
    });

    if (toggle8BitBtn) {
      toggle8BitBtn.addEventListener('click', function () {
        const next = toggle8BitBtn.getAttribute('aria-pressed') !== 'true';
        toggle8BitBtn.setAttribute('aria-pressed', String(next));
        toggle8BitBtn.textContent = next ? 'DECODE TO HD' : '8-BIT PREVIEW';
        if (SFX) SFX.playClick();
        pixelReveal.setGallery8BitMode(next);
      });
    }

    // Lightbox Functions
    function renderLightbox() {
      const item = visibleItems[currentLightboxIdx];
      if (!item || !lbImg) return;
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      if (lbFilename) lbFilename.textContent = item.filename + ' · ' + item.zoneLabel;
      if (lbCaption) lbCaption.textContent = item.caption;
      if (lbCounter) {
        const cur = String(currentLightboxIdx + 1).padStart(2, '0');
        const tot = String(visibleItems.length).padStart(2, '0');
        lbCounter.textContent = cur + ' / ' + tot;
      }
    }

    function openLightbox(index) {
      if (!lightbox || !visibleItems.length) return;
      currentLightboxIdx = index;
      renderLightbox();
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (SFX) SFX.playClick();
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (SFX) SFX.playTick();
    }

    function stepLightbox(delta) {
      if (!visibleItems.length) return;
      currentLightboxIdx = (currentLightboxIdx + delta + visibleItems.length) % visibleItems.length;
      renderLightbox();
      if (SFX) SFX.playTick();
    }

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener('click', function () { stepLightbox(1); });

    if (lightbox) {
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeLightbox();
      });
    }

    window.addEventListener('keydown', function (e) {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });

    buildGallery();
  }

  /* ------------------------------------------------------------------------
     Level 06: Squad Presets + Backstreet Stacker Wiring
     ------------------------------------------------------------------------ */
  function initSquadPresets(onSyncSquad) {
    const listEl = document.getElementById('squad-presets-list');
    const syncBtn = document.getElementById('squad-sync-btn');
    const waDirect = document.getElementById('squad-wa-direct');
    if (!listEl) return;

    let selectedPreset = DATA.SQUAD_PRESETS[0];

    function updateDirectLink() {
      if (!waDirect || !selectedPreset) return;
      const msg =
        'Hey Backstreet Studios! Planning a ' +
        selectedPreset.title +
        ' (' +
        selectedPreset.rateLabel +
        ') at Churchgate. Can we check availability?';
      waDirect.href = DATA.BUSINESS.whatsappBase + '?text=' + encodeURIComponent(msg);
    }

    listEl.innerHTML = DATA.SQUAD_PRESETS.map(function (p, i) {
      return (
        '<button type="button" class="squad-preset-card' +
        (i === 0 ? ' is-selected' : '') +
        '" role="radio" aria-checked="' +
        (i === 0 ? 'true' : 'false') +
        '" data-preset-id="' +
        p.id +
        '">' +
        '<span class="preset-radio" aria-hidden="true"></span>' +
        '<span class="preset-content">' +
        '<div class="preset-title">' +
        p.title +
        '</div>' +
        '<div class="preset-desc">' +
        p.desc +
        '</div>' +
        '</span>' +
        '<span class="preset-rate mono-num">' +
        p.rateLabel +
        '</span>' +
        '</button>'
      );
    }).join('');

    const cards = Array.from(listEl.querySelectorAll('.squad-preset-card'));
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        const found = DATA.SQUAD_PRESETS.find(function (p) {
          return p.id === card.dataset.presetId;
        });
        if (!found) return;
        selectedPreset = found;
        cards.forEach(function (c) {
          const isSel = c === card;
          c.classList.toggle('is-selected', isSel);
          c.setAttribute('aria-checked', String(isSel));
        });
        updateDirectLink();
        if (SFX) SFX.playTick();
      });
    });

    if (syncBtn) {
      syncBtn.addEventListener('click', function () {
        if (SFX) SFX.playClear();
        onSyncSquad(selectedPreset);
      });
    }

    updateDirectLink();
  }

  /* ------------------------------------------------------------------------
     Utility: #4EC5F1 Sync Pulse on OS Window
     ------------------------------------------------------------------------ */
  function pulseWindow(el) {
    if (!el) return;
    el.classList.remove('is-sync-pulsing');
    void el.offsetWidth;
    el.classList.add('is-sync-pulsing');
  }

  /* ------------------------------------------------------------------------
     Level 07: BOOK_SLOT.EXE WhatsApp Booking Builder
     ------------------------------------------------------------------------ */
  function initBookingBuilder() {
    const winEl = document.getElementById('book-slot-window');
    const form = document.getElementById('booking-form');
    const nameInput = document.getElementById('book-name');
    const zoneSelect = document.getElementById('book-zone');
    const dateInput = document.getElementById('book-date');
    const timeSelect = document.getElementById('book-time');
    const durationSelect = document.getElementById('book-duration');
    const squadInput = document.getElementById('book-squad');
    const unitsInput = document.getElementById('book-units');
    const setupRow = document.getElementById('book-setup-row');
    const extraWrap = document.getElementById('book-extra-wrap');
    const extraSelect = document.getElementById('book-extra-controllers');
    const notesInput = document.getElementById('book-notes');

    const errName = document.getElementById('err-name');
    const errDate = document.getElementById('err-date');
    const syncBanner = document.getElementById('booking-sync-banner');
    const syncText = document.getElementById('booking-sync-text');
    const syncClear = document.getElementById('booking-sync-clear');
    const confirmBox = document.getElementById('booking-confirm-box');
    const confirmSummary = document.getElementById('booking-confirm-summary');
    const waFallback = document.getElementById('booking-wa-fallback');

    if (!form) return {};

    // Default date to today in IST
    const istToday = getISTParts().isoDate;
    if (dateInput) {
      dateInput.value = istToday;
      dateInput.min = istToday;
    }

    function syncExtraControllersVisibility() {
      if (!zoneSelect || !extraWrap) return;
      // Show EXTRA CONTROLLERS (PS5) strictly ONLY when PS5 Lounge is active
      const isPS5Only = zoneSelect.value === 'PS5 Lounge';
      extraWrap.hidden = !isPS5Only;
      extraWrap.style.display = isPS5Only ? '' : 'none';
      if (setupRow) {
        setupRow.classList.toggle('is-single-col', !isPS5Only);
      }
      if (!isPS5Only && extraSelect) extraSelect.value = '0';
    }

    const DEFAULT_UNITS_BY_ZONE = {
      'PS5 Lounge': '1 PS5 Lounge',
      'High-FPS PC Arena': '1 PC Rig',
      'Pool Lounge': '1 Pool Table',
      'Squad: 10–16 PC LAN Block': '10–16 PC Rigs',
      'Squad: All 5 PS5 Lounges': 'All 5 PS5 Lounges',
      'Squad: Both Pool Tables': '2 Full-Size Tables',
      'Multi-Zone / Custom Hangout': 'Multi-Zone Setup'
    };

    const defaultUnitValues = Object.keys(DEFAULT_UNITS_BY_ZONE).map(function (k) {
      return DEFAULT_UNITS_BY_ZONE[k];
    });

    zoneSelect.addEventListener('change', function () {
      syncExtraControllersVisibility();
      if (unitsInput && (!unitsInput.value.trim() || defaultUnitValues.indexOf(unitsInput.value.trim()) !== -1)) {
        unitsInput.value = DEFAULT_UNITS_BY_ZONE[zoneSelect.value] || '';
      }
      if (SFX) SFX.playTick();
    });
    syncExtraControllersVisibility();

    if (syncClear) {
      syncClear.addEventListener('click', function () {
        if (syncBanner) syncBanner.hidden = true;
        if (notesInput) notesInput.value = '';
        if (SFX) SFX.playTick();
      });
    }

    function appendNoteLine(line) {
      if (!notesInput || !line) return;
      const existing = notesInput.value.trim();
      // Replace prior Stacker score line cleanly if updating score
      if (line.indexOf('Backstreet Stacker') !== -1 && existing.indexOf('Backstreet Stacker') !== -1) {
        notesInput.value = existing.replace(/P\.S\. Scored \d+ pts on Backstreet Stacker!/, line);
        return;
      }
      if (existing.indexOf(line) !== -1) return;
      notesInput.value = existing ? existing + '\n' + line : line;
    }

    function setOptionIfExists(selectEl, value) {
      if (!selectEl || !value) return;
      const opts = Array.from(selectEl.options);
      const match = opts.find(function (o) {
        return o.value === value;
      });
      if (match) selectEl.value = value;
    }

    function syncFromCalculator(payload) {
      setOptionIfExists(zoneSelect, payload.zone);
      setOptionIfExists(durationSelect, payload.duration);
      if (squadInput) squadInput.value = String(payload.squadSize);
      if (unitsInput) unitsInput.value = payload.units;
      syncExtraControllersVisibility();
      if (extraSelect && payload.extraControllers !== undefined) {
        extraSelect.value = String(payload.extraControllers);
      }
      appendNoteLine(payload.note);

      if (syncBanner && syncText) {
        syncText.textContent = 'SYNCED FROM SPLIT_BILL.APP · ' + payload.zone.toUpperCase();
        syncBanner.hidden = false;
      }
      if (winEl) {
        winEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        pulseWindow(winEl);
      }
    }

    function syncFromSquad(preset) {
      setOptionIfExists(zoneSelect, preset.bookingZone);
      setOptionIfExists(durationSelect, preset.duration);
      if (squadInput) squadInput.value = String(preset.squadSize);
      if (unitsInput) unitsInput.value = preset.units;
      syncExtraControllersVisibility();
      appendNoteLine(preset.note);

      if (syncBanner && syncText) {
        syncText.textContent = 'SYNCED FROM SQUAD_MODE.EXE · ' + preset.title.toUpperCase();
        syncBanner.hidden = false;
      }
      if (winEl) {
        winEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        pulseWindow(winEl);
      }
    }

    function syncGamePreloadRequest() {
      appendNoteLine('Game Pre-load Request: ');
      if (syncBanner && syncText) {
        syncText.textContent = 'PRE-LOAD REQUEST READY — TYPE YOUR TITLE BELOW';
        syncBanner.hidden = false;
      }
      if (winEl) {
        winEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        pulseWindow(winEl);
      }
      if (notesInput) {
        setTimeout(function () {
          notesInput.focus();
          notesInput.setSelectionRange(notesInput.value.length, notesInput.value.length);
        }, 380);
      }
    }

    function attachStackerScore(points) {
      const line = 'P.S. Scored ' + points + ' pts on Backstreet Stacker!';
      appendNoteLine(line);
      if (syncBanner && syncText) {
        syncText.textContent = 'ATTACHED STACKER SCORE (' + points + ' PTS) TO BOOKING';
        syncBanner.hidden = false;
      }
      if (winEl) {
        winEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        pulseWindow(winEl);
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;

      const name = (nameInput.value || '').trim();
      const dateVal = dateInput.value;

      if (!name) {
        nameInput.classList.add('is-invalid');
        if (errName) errName.textContent = 'Please enter your name so the desk can hold your slot.';
        valid = false;
      } else {
        nameInput.classList.remove('is-invalid');
        if (errName) errName.textContent = '';
      }

      if (!dateVal) {
        dateInput.classList.add('is-invalid');
        if (errDate) errDate.textContent = 'Please choose a booking date.';
        valid = false;
      } else {
        dateInput.classList.remove('is-invalid');
        if (errDate) errDate.textContent = '';
      }

      if (!valid) {
        if (SFX) SFX.playGameOver();
        return;
      }

      const zone = zoneSelect.value;
      const time = timeSelect.value;
      const duration = durationSelect.value;
      const squad = squadInput.value || '1';
      const units = (unitsInput.value || '').trim();
      const extraVal = extraWrap && !extraWrap.hidden && extraSelect ? parseInt(extraSelect.value, 10) : 0;
      const notes = (notesInput.value || '').trim();

      const lines = [
        'Hey Backstreet Studios! I would like to book a slot:',
        '• Name: ' + name,
        '• Zone: ' + zone,
        '• Date: ' + dateVal,
        '• Preferred Time: ' + time + ' IST',
        '• Duration: ' + duration,
        '• Squad Size: ' + squad + (parseInt(squad, 10) === 1 ? ' player' : ' players')
      ];
      if (units) lines.push('• Setup: ' + units);
      if (extraVal > 0) lines.push('• Extra PS5 Controllers: +' + extraVal);
      if (notes) lines.push('• Notes: ' + notes);

      const message = lines.join('\n');
      const waUrl = DATA.BUSINESS.whatsappBase + '?text=' + encodeURIComponent(message);

      if (SFX) SFX.playClear();
      if (confirmSummary) {
        confirmSummary.textContent =
          name +
          ' · ' +
          zone +
          ' · ' +
          dateVal +
          ' at ' +
          time +
          ' (' +
          duration +
          ', Squad: ' +
          squad +
          ')';
      }
      if (waFallback) waFallback.href = waUrl;
      if (confirmBox) confirmBox.hidden = false;

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    return {
      syncFromCalculator,
      syncFromSquad,
      syncGamePreloadRequest,
      attachStackerScore
    };
  }

  /* ------------------------------------------------------------------------
     Bootstrap Everything on DOMContentLoaded
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    const crt = createCrtController();
    initClockAndAfterHours(crt);
    initArcadeHUD(crt);
    initMobileNav();
    crt.runInitialSessionBoot();
    initHeroScene();
    initPacManScrollRail();
    initScrollReveals();

    const pixelReveal = new PIXEL.PixelRevealEngine();
    const booking = initBookingBuilder();

    const calculator = new window.BackstreetCalculator({
      onLockIn: function (payload) {
        booking.syncFromCalculator(payload);
      }
    });

    initZoneCards(pixelReveal, calculator);
    initGamesShelf(function () {
      booking.syncGamePreloadRequest();
    });
    initGalleryAndLightbox(pixelReveal);
    initSquadPresets(function (preset) {
      booking.syncFromSquad(preset);
    });

    // Initialize Playable Mini-Game: BACKSTREET STACKER
    const bragBanner = document.getElementById('stacker-brag-banner');
    const bragPointsEl = document.getElementById('stacker-brag-points');
    const bragBtn = document.getElementById('stacker-brag-btn');
    let latestBragScore = 0;

    const stacker = new window.BackstreetStacker({
      canvas: document.getElementById('stacker-canvas'),
      canvasShell: document.getElementById('stacker-canvas-shell'),
      nextCanvas: document.getElementById('stacker-next-canvas'),
      scoreEl: document.getElementById('stacker-score'),
      linesEl: document.getElementById('stacker-lines'),
      bestEl: document.getElementById('stacker-best'),
      overlayEl: document.getElementById('stacker-overlay'),
      overlayTitleEl: document.getElementById('stacker-overlay-title'),
      overlaySubEl: document.getElementById('stacker-overlay-sub'),
      startBtn: document.getElementById('stacker-start-btn'),
      pauseBtn: document.getElementById('stacker-pause-btn'),
      resetBtn: document.getElementById('stacker-reset-btn'),
      touchButtons: Array.from(document.querySelectorAll('[data-stacker-action]')),
      onScoreUpdate: function (info) {
        const scoreToBrag = Math.max(info.score || 0, info.best || 0);
        if (scoreToBrag > 0 && bragBanner && bragPointsEl) {
          latestBragScore = scoreToBrag;
          bragPointsEl.textContent = scoreToBrag + ' PTS';
          bragBanner.hidden = false;
        }
      }
    });

    // If visitor already has a saved high score in localStorage, surface brag option
    if (stacker && stacker.best > 0 && bragBanner && bragPointsEl) {
      latestBragScore = stacker.best;
      bragPointsEl.textContent = stacker.best + ' PTS';
      bragBanner.hidden = false;
    }

    if (bragBtn) {
      bragBtn.addEventListener('click', function () {
        if (SFX) SFX.playClear();
        booking.attachStackerScore(latestBragScore);
      });
    }

    // Initialize Spinning 3D Pixel Churchgate Radar Globe
    const radarCanvas = document.getElementById('churchgate-radar-canvas');
    if (PIXEL && radarCanvas) {
      PIXEL.initChurchgateRadar(radarCanvas);
    }
  });
})();
