/* ==========================================================================
   Backstreet Studios — SPLIT_BILL.APP Interactive Cost Estimator
   Strictly hides Extra Controllers when Pool or PC Arena is selected.
   ========================================================================== */

(function () {
  'use strict';

  const ZONE_CONFIG = {
    pool: {
      label: 'Pool Lounge',
      bookingZone: 'Pool Lounge',
      unitLabel: 'TABLES',
      unitSingular: 'Table',
      unitPlural: 'Tables',
      maxUnits: 2,
      frameUnitLabel: 'FRAMES',
      frameMaxUnits: 5,
      rates: {
        '30m': 400,
        '1h': 600,
        '2h': 1200,
        '3h': 1800,
        frame: 200
      }
    },
    pc: {
      label: 'High-FPS PC Arena',
      bookingZone: 'High-FPS PC Arena',
      unitLabel: 'PC RIGS',
      unitSingular: 'PC Rig',
      unitPlural: 'PC Rigs',
      maxUnits: 16,
      rates: {
        '30m': 100,
        '1h': 150,
        '2h': 300,
        '3h': 450
      }
    },
    ps5: {
      label: 'PS5 Lounges',
      bookingZone: 'PS5 Lounge',
      unitLabel: 'LOUNGES',
      unitSingular: 'PS5 Lounge',
      unitPlural: 'PS5 Lounges',
      maxUnits: 5,
      rates: {
        '30m': 200,
        '1h': 300,
        '2h': 600,
        '3h': 900
      },
      extraControllerRates: {
        '30m': 50,
        '1h': 100,
        '2h': 200,
        '3h': 300
      }
    }
  };

  const DURATION_LABELS = {
    '30m': '30 Mins',
    '1h': '1 Hour',
    '2h': '2 Hours',
    '3h': '3 Hours',
    frame: 'Per Frame (10m max)'
  };

  class SplitBillCalculator {
    constructor(options) {
      this.onLockIn = options.onLockIn || function () {};
      this.state = {
        zone: 'ps5',
        duration: '1h',
        units: 1,
        extraControllers: 0,
        squadSize: 4
      };

      this.displayedTotal = 0;
      this.displayedSplit = 0;
      this.animFrame = null;

      this.cacheElements();
      if (!this.root) return;
      this.bindEvents();
      this.render(true);
    }

    cacheElements() {
      this.root = document.getElementById('split-bill-app');
      if (!this.root) return;
      this.zoneBtns = Array.from(this.root.querySelectorAll('[data-calc-zone]'));
      this.durationBtns = Array.from(this.root.querySelectorAll('[data-calc-duration]'));
      this.frameBtn = this.root.querySelector('[data-calc-duration="frame"]');

      this.unitsLabelEl = document.getElementById('calc-units-label');
      this.unitsValEl = document.getElementById('calc-units-val');
      this.unitsMinusBtn = document.getElementById('calc-units-minus');
      this.unitsPlusBtn = document.getElementById('calc-units-plus');

      this.extraWrapEl = document.getElementById('calc-extra-controllers-wrap');
      this.extraValEl = document.getElementById('calc-extra-val');
      this.extraMinusBtn = document.getElementById('calc-extra-minus');
      this.extraPlusBtn = document.getElementById('calc-extra-plus');

      this.squadValEl = document.getElementById('calc-squad-val');
      this.squadMinusBtn = document.getElementById('calc-squad-minus');
      this.squadPlusBtn = document.getElementById('calc-squad-plus');

      this.receiptLinesEl = document.getElementById('calc-receipt-lines');
      this.totalValEl = document.getElementById('calc-total-val');
      this.splitValEl = document.getElementById('calc-split-val');
      this.splitSubEl = document.getElementById('calc-split-sub');
      this.lockInBtn = document.getElementById('calc-lock-in-btn');
    }

    bindEvents() {
      this.zoneBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setZone(btn.dataset.calcZone);
          if (window.BackstreetSFX) window.BackstreetSFX.playClick();
        });
      });

      this.durationBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setDuration(btn.dataset.calcDuration);
          if (window.BackstreetSFX) window.BackstreetSFX.playTick();
        });
      });

      this.unitsMinusBtn.addEventListener('click', () => this.adjustUnits(-1));
      this.unitsPlusBtn.addEventListener('click', () => this.adjustUnits(1));

      this.extraMinusBtn.addEventListener('click', () => this.adjustExtra(-1));
      this.extraPlusBtn.addEventListener('click', () => this.adjustExtra(1));

      this.squadMinusBtn.addEventListener('click', () => this.adjustSquad(-1));
      this.squadPlusBtn.addEventListener('click', () => this.adjustSquad(1));

      this.lockInBtn.addEventListener('click', () => {
        if (window.BackstreetSFX) window.BackstreetSFX.playClear();
        this.onLockIn(this.getSummaryPayload());
      });
    }

    getUnitMax() {
      const cfg = ZONE_CONFIG[this.state.zone];
      if (this.state.zone === 'pool' && this.state.duration === 'frame') {
        return cfg.frameMaxUnits;
      }
      return cfg.maxUnits;
    }

    setZone(zone) {
      if (!ZONE_CONFIG[zone]) return;
      this.state.zone = zone;

      // FRAME duration is ONLY valid for Pool Lounge
      if (zone !== 'pool' && this.state.duration === 'frame') {
        this.state.duration = '1h';
      }

      // Reset extra controllers when leaving PS5
      if (zone !== 'ps5') {
        this.state.extraControllers = 0;
      }

      // Clamp units to valid zone maximum
      const maxU = this.getUnitMax();
      if (this.state.units > maxU) this.state.units = maxU;
      if (this.state.units < 1) this.state.units = 1;

      this.render(false);
    }

    setDuration(dur) {
      if (dur === 'frame' && this.state.zone !== 'pool') return;
      this.state.duration = dur;
      const maxU = this.getUnitMax();
      if (this.state.units > maxU) this.state.units = maxU;
      this.render(false);
    }

    adjustUnits(delta) {
      const maxU = this.getUnitMax();
      const next = Math.max(1, Math.min(maxU, this.state.units + delta));
      if (next === this.state.units) return;
      this.state.units = next;
      if (window.BackstreetSFX) window.BackstreetSFX.playTick();
      this.render(false);
    }

    adjustExtra(delta) {
      if (this.state.zone !== 'ps5') return;
      const next = Math.max(0, Math.min(3, this.state.extraControllers + delta));
      if (next === this.state.extraControllers) return;
      this.state.extraControllers = next;
      if (window.BackstreetSFX) window.BackstreetSFX.playTick();
      this.render(false);
    }

    adjustSquad(delta) {
      const next = Math.max(1, Math.min(16, this.state.squadSize + delta));
      if (next === this.state.squadSize) return;
      this.state.squadSize = next;
      if (window.BackstreetSFX) window.BackstreetSFX.playTick();
      this.render(false);
    }

    compute() {
      const cfg = ZONE_CONFIG[this.state.zone];
      const unitRate = cfg.rates[this.state.duration];
      const baseCost = unitRate * this.state.units;

      let extraCost = 0;
      const extraCount = this.state.zone === 'ps5' ? this.state.extraControllers : 0;
      if (this.state.zone === 'ps5' && extraCount > 0) {
        extraCost = cfg.extraControllerRates[this.state.duration] * extraCount;
      }

      const total = baseCost + extraCost;
      const rawPerPerson = total / this.state.squadSize;
      const isExact = total % this.state.squadSize === 0;
      const perPerson = Math.ceil(rawPerPerson);

      return {
        cfg,
        unitRate,
        baseCost,
        extraCount,
        extraCost,
        total,
        perPerson,
        isExact
      };
    }

    animateNumbers(targetTotal, targetSplit, isExact, immediate) {
      const formatRupee = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
      const reduced =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (immediate || reduced) {
        this.displayedTotal = targetTotal;
        this.displayedSplit = targetSplit;
        this.totalValEl.textContent = formatRupee(targetTotal);
        this.splitValEl.textContent = (isExact ? '' : '≈ ') + formatRupee(targetSplit);
        return;
      }

      if (this.animFrame) cancelAnimationFrame(this.animFrame);
      if (this.finalizeTimer) clearTimeout(this.finalizeTimer);
      const startTotal = this.displayedTotal;
      const startSplit = this.displayedSplit;
      let startTime = null;
      const durationMs = 220;

      const commitFinal = () => {
        if (this.animFrame) {
          cancelAnimationFrame(this.animFrame);
          this.animFrame = null;
        }
        if (this.finalizeTimer) {
          clearTimeout(this.finalizeTimer);
          this.finalizeTimer = null;
        }
        this.displayedTotal = targetTotal;
        this.displayedSplit = targetSplit;
        this.totalValEl.textContent = formatRupee(targetTotal);
        this.splitValEl.textContent = (isExact ? '' : '≈ ') + formatRupee(targetSplit);
      };

      const tick = (now) => {
        if (startTime === null) startTime = now;
        const t = Math.max(0, Math.min(1, (now - startTime) / durationMs));
        const eased = 1 - Math.pow(1 - t, 3);
        const curTotal = startTotal + (targetTotal - startTotal) * eased;
        const curSplit = startSplit + (targetSplit - startSplit) * eased;

        this.totalValEl.textContent = formatRupee(curTotal);
        this.splitValEl.textContent = (isExact ? '' : '≈ ') + formatRupee(curSplit);

        if (t < 1) {
          this.animFrame = requestAnimationFrame(tick);
        } else {
          commitFinal();
        }
      };

      this.animFrame = requestAnimationFrame(tick);
      this.finalizeTimer = setTimeout(commitFinal, durationMs + 45);
    }

    render(immediate) {
      const { cfg, baseCost, extraCount, extraCost, total, perPerson, isExact } = this.compute();
      const isFrame = this.state.zone === 'pool' && this.state.duration === 'frame';
      const maxU = this.getUnitMax();

      // Active states on Zone buttons
      this.zoneBtns.forEach((btn) => {
        const active = btn.dataset.calcZone === this.state.zone;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      // Show FRAME button ONLY for Pool
      if (this.frameBtn) {
        this.frameBtn.hidden = this.state.zone !== 'pool';
      }

      // Active states on Duration buttons
      this.durationBtns.forEach((btn) => {
        const active = btn.dataset.calcDuration === this.state.duration;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      // Units stepper
      this.unitsLabelEl.textContent = isFrame
        ? cfg.frameUnitLabel + ' (1–' + maxU + ')'
        : cfg.unitLabel + ' (1–' + maxU + ')';
      this.unitsValEl.textContent = String(this.state.units);
      this.unitsMinusBtn.disabled = this.state.units <= 1;
      this.unitsPlusBtn.disabled = this.state.units >= maxU;

      // CRITICAL: Completely hide Extra Controllers when Pool or PC Arena is selected
      const showExtra = this.state.zone === 'ps5';
      this.extraWrapEl.hidden = !showExtra;
      this.extraWrapEl.style.display = showExtra ? '' : 'none';
      this.extraValEl.textContent = String(this.state.extraControllers);
      this.extraMinusBtn.disabled = this.state.extraControllers <= 0;
      this.extraPlusBtn.disabled = this.state.extraControllers >= 3;

      // Split Squad stepper
      this.squadValEl.textContent = String(this.state.squadSize);
      this.squadMinusBtn.disabled = this.state.squadSize <= 1;
      this.squadPlusBtn.disabled = this.state.squadSize >= 16;

      // Itemized Receipt Lines
      const unitWord = isFrame
        ? this.state.units === 1
          ? 'Frame (10m max)'
          : 'Frames (10m max each)'
        : this.state.units === 1
        ? cfg.unitSingular
        : cfg.unitPlural;

      const durNote = isFrame ? '' : ' · ' + DURATION_LABELS[this.state.duration];
      let html =
        '<div class="receipt-line"><span>' +
        this.state.units +
        ' × ' +
        unitWord +
        durNote +
        '</span><span>₹' +
        baseCost.toLocaleString('en-IN') +
        '</span></div>';

      if (showExtra && extraCount > 0) {
        html +=
          '<div class="receipt-line"><span>' +
          extraCount +
          ' × Extra Controller' +
          (extraCount > 1 ? 's' : '') +
          ' (' +
          DURATION_LABELS[this.state.duration] +
          ')</span><span>+₹' +
          extraCost.toLocaleString('en-IN') +
          '</span></div>';
      }

      this.receiptLinesEl.innerHTML = html;
      this.splitSubEl.textContent =
        'PER PERSON · SPLIT BY ' + this.state.squadSize + (this.state.squadSize === 1 ? ' PLAYER' : ' FRIENDS');

      this.animateNumbers(total, perPerson, isExact, immediate);
    }

    getSummaryPayload() {
      const { cfg, extraCount, total, perPerson } = this.compute();
      const isFrame = this.state.zone === 'pool' && this.state.duration === 'frame';
      const unitDesc = isFrame
        ? this.state.units + ' Frame' + (this.state.units > 1 ? 's' : '')
        : this.state.units + ' ' + (this.state.units === 1 ? cfg.unitSingular : cfg.unitPlural);

      const parts = [
        'Estimator Sync: ' + unitDesc,
        DURATION_LABELS[this.state.duration],
        'Total ₹' + total.toLocaleString('en-IN'),
        'Split ₹' + perPerson.toLocaleString('en-IN') + '/person (' + this.state.squadSize + ' players)'
      ];
      if (this.state.zone === 'ps5' && extraCount > 0) {
        parts.splice(2, 0, extraCount + ' extra controller' + (extraCount > 1 ? 's' : ''));
      }

      return {
        zone: cfg.bookingZone,
        duration: DURATION_LABELS[this.state.duration],
        units: unitDesc,
        squadSize: this.state.squadSize,
        extraControllers: this.state.zone === 'ps5' ? extraCount : 0,
        note: parts.join(' · ')
      };
    }
  }

  window.BackstreetCalculator = SplitBillCalculator;
})();
