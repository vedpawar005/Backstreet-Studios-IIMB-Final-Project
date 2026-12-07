/* ==========================================================================
   Backstreet Studios — BACKSTREET STACKER (Playable 8-Bit Arcade Mini-Game)
   60fps Falling-Block Precision Stacker with Keyboard + Mobile Touch Controls
   ========================================================================== */

(function () {
  'use strict';

  const COLS = 10;
  const ROWS = 18;
  const CELL = 24;
  const BEST_KEY = 'backstreet_stacker_best';

  const SHAPES = [
    {
      name: 'I',
      color: '#4EC5F1',
      matrix: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]
    },
    {
      name: 'O',
      color: '#F4C430',
      matrix: [
        [1, 1],
        [1, 1]
      ]
    },
    {
      name: 'T',
      color: '#E05A36',
      matrix: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
      ]
    },
    {
      name: 'S',
      color: '#39C97B',
      matrix: [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
      ]
    },
    {
      name: 'Z',
      color: '#E05A36',
      matrix: [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
      ]
    },
    {
      name: 'J',
      color: '#4EC5F1',
      matrix: [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
      ]
    },
    {
      name: 'L',
      color: '#F4C430',
      matrix: [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
      ]
    }
  ];

  function createEmptyBoard() {
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      grid.push(new Array(COLS).fill(null));
    }
    return grid;
  }

  function cloneMatrix(m) {
    return m.map(function (row) {
      return row.slice();
    });
  }

  function rotateClockwise(matrix) {
    const N = matrix.length;
    const out = [];
    for (let r = 0; r < N; r++) {
      out.push(new Array(N).fill(0));
    }
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        out[c][N - 1 - r] = matrix[r][c];
      }
    }
    return out;
  }

  class BackstreetStacker {
    constructor(options) {
      this.canvas = options.canvas;
      this.canvasShell =
        options.canvasShell || (this.canvas ? this.canvas.closest('.stacker-canvas-shell') : null);
      this.nextCanvas = options.nextCanvas;
      this.scoreEl = options.scoreEl;
      this.linesEl = options.linesEl;
      this.bestEl = options.bestEl;
      this.overlayEl = options.overlayEl;
      this.overlayTitleEl = options.overlayTitleEl;
      this.overlaySubEl = options.overlaySubEl;
      this.startBtn = options.startBtn;
      this.pauseBtn = options.pauseBtn;
      this.resetBtn = options.resetBtn;
      this.touchButtons = options.touchButtons || [];
      this.onScoreUpdate = options.onScoreUpdate || function () {};

      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.canvas.width = COLS * CELL;
      this.canvas.height = ROWS * CELL;
      this.ctx.imageSmoothingEnabled = false;

      if (this.nextCanvas) {
        this.nextCtx = this.nextCanvas.getContext('2d');
        this.nextCanvas.width = 72;
        this.nextCanvas.height = 48;
        this.nextCtx.imageSmoothingEnabled = false;
      }

      this.board = createEmptyBoard();
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.best = this.loadBest();
      this.status = 'idle'; // 'idle' | 'playing' | 'paused' | 'gameover'
      this.current = null;
      this.next = this.randomPiece();
      this.bag = [];
      this.particles = [];
      this.flashRows = [];
      this.flashTimer = 0;

      this.lastTime = 0;
      this.dropAccumulator = 0;
      this.rafId = null;

      this.updateHUD();
      this.bindControls();
      this.renderNext();
      this.render();
    }

    loadBest() {
      try {
        const val = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
        return Number.isFinite(val) && val > 0 ? val : 0;
      } catch (_err) {
        return 0;
      }
    }

    saveBest(val) {
      try {
        localStorage.setItem(BEST_KEY, String(val));
      } catch (_err) {
        // Storage unavailable
      }
    }

    randomPiece() {
      if (!this.bag || this.bag.length === 0) {
        this.bag = SHAPES.slice();
        for (let i = this.bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = this.bag[i];
          this.bag[i] = this.bag[j];
          this.bag[j] = tmp;
        }
      }
      const base = this.bag.pop();
      return {
        name: base.name,
        color: base.color,
        matrix: cloneMatrix(base.matrix),
        x: Math.floor((COLS - base.matrix[0].length) / 2),
        y: 0
      };
    }

    getDropInterval() {
      return Math.max(120, 680 - (this.level - 1) * 58);
    }

    start() {
      if (this.status === 'playing') return;
      if (this.status === 'idle' || this.status === 'gameover') {
        this.board = createEmptyBoard();
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.particles = [];
        this.flashRows = [];
        this.next = this.randomPiece();
        this.spawnNext();
      }
      this.status = 'playing';
      this.dropAccumulator = 0;
      this.lastTime = performance.now();
      this.hideOverlay();
      this.updateHUD();
      if (window.BackstreetSFX) window.BackstreetSFX.playClick();
      this.startLoop();
    }

    togglePause() {
      if (this.status === 'playing') {
        this.status = 'paused';
        this.showOverlay('PAUSED', 'PRESS RESUME OR [P]');
        if (this.pauseBtn) this.pauseBtn.textContent = 'RESUME';
        this.updateHUD();
        if (window.BackstreetSFX) window.BackstreetSFX.playClick();
      } else if (this.status === 'paused') {
        this.status = 'playing';
        this.lastTime = performance.now();
        this.hideOverlay();
        if (this.pauseBtn) this.pauseBtn.textContent = 'PAUSE';
        this.updateHUD();
        if (window.BackstreetSFX) window.BackstreetSFX.playClick();
        this.startLoop();
      }
    }

    reset() {
      this.board = createEmptyBoard();
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.particles = [];
      this.flashRows = [];
      this.current = null;
      this.next = this.randomPiece();
      this.status = 'idle';
      this.showOverlay('BACKSTREET STACKER', 'PRESS START TO DROP BLOCKS');
      if (this.pauseBtn) this.pauseBtn.textContent = 'PAUSE';
      this.updateHUD();
      this.render();
      if (window.BackstreetSFX) window.BackstreetSFX.playClick();
    }

    spawnNext() {
      this.current = this.next;
      this.current.x = Math.floor((COLS - this.current.matrix[0].length) / 2);
      this.current.y = 0;
      this.next = this.randomPiece();
      this.renderNext();

      if (this.collides(this.current.matrix, this.current.x, this.current.y)) {
        this.status = 'gameover';
        this.updateHUD();
        if (window.BackstreetSFX) window.BackstreetSFX.playGameOver();
        this.showOverlay('GAME OVER', 'SCORE: ' + this.score + ' · PRESS START');
        this.onScoreUpdate({
          score: this.score,
          best: this.best,
          lines: this.lines,
          finished: true
        });
      }
    }

    collides(matrix, offsetX, offsetY) {
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (!matrix[r][c]) continue;
          const nx = offsetX + c;
          const ny = offsetY + r;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && this.board[ny][nx]) return true;
        }
      }
      return false;
    }

    move(dir) {
      if (this.status !== 'playing' || !this.current) return;
      if (!this.collides(this.current.matrix, this.current.x + dir, this.current.y)) {
        this.current.x += dir;
        if (window.BackstreetSFX) window.BackstreetSFX.playGameMove();
        this.render();
      }
    }

    rotate() {
      if (this.status !== 'playing' || !this.current) return;
      const rotated = rotateClockwise(this.current.matrix);
      const kicks = [0, -1, 1, -2, 2];
      for (let i = 0; i < kicks.length; i++) {
        if (!this.collides(rotated, this.current.x + kicks[i], this.current.y)) {
          this.current.matrix = rotated;
          this.current.x += kicks[i];
          if (window.BackstreetSFX) window.BackstreetSFX.playGameRotate();
          this.render();
          return;
        }
      }
    }

    softDrop() {
      if (this.status !== 'playing' || !this.current) return;
      if (!this.collides(this.current.matrix, this.current.x, this.current.y + 1)) {
        this.current.y += 1;
        this.score += 1;
        this.syncBest();
        this.updateHUD();
        this.dropAccumulator = 0;
        this.render();
      } else {
        this.lockPiece();
      }
    }

    hardDrop() {
      if (this.status !== 'playing' || !this.current) return;
      let dropped = 0;
      while (!this.collides(this.current.matrix, this.current.x, this.current.y + 1)) {
        this.current.y += 1;
        dropped += 1;
      }
      if (dropped > 0) {
        this.score += dropped * 2;
        this.syncBest();
        this.updateHUD();
      }
      this.lockPiece();
    }

    lockPiece() {
      const m = this.current.matrix;
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          const by = this.current.y + r;
          const bx = this.current.x + c;
          if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) {
            this.board[by][bx] = this.current.color;
          }
        }
      }

      const clearedRows = [];
      for (let r = ROWS - 1; r >= 0; r--) {
        if (this.board[r].every(Boolean)) {
          clearedRows.push(r);
        }
      }

      if (clearedRows.length > 0) {
        // Spawn crisp celebratory pixel particles
        clearedRows.forEach((rowIdx) => {
          for (let c = 0; c < COLS; c++) {
            const colColor = this.board[rowIdx][c] || '#F4C430';
            for (let p = 0; p < 2; p++) {
              this.particles.push({
                x: c * CELL + CELL / 2,
                y: rowIdx * CELL + CELL / 2,
                vx: (Math.random() - 0.5) * 4.2,
                vy: -1.5 - Math.random() * 2.5,
                life: 22 + Math.floor(Math.random() * 14),
                color: colColor
              });
            }
          }
        });

        // Remove cleared rows cleanly
        const remaining = this.board.filter(function (_row, idx) {
          return clearedRows.indexOf(idx) === -1;
        });
        while (remaining.length < ROWS) {
          remaining.unshift(new Array(COLS).fill(null));
        }
        this.board = remaining;

        const pointsTable = [0, 100, 300, 500, 800];
        this.lines += clearedRows.length;
        this.score += (pointsTable[clearedRows.length] || 800) * this.level;
        this.level = 1 + Math.floor(this.lines / 6);
        this.syncBest();
        this.updateHUD();
        if (window.BackstreetSFX) window.BackstreetSFX.playClear();
        this.onScoreUpdate({
          score: this.score,
          best: this.best,
          lines: this.lines,
          cleared: true
        });
      } else {
        if (window.BackstreetSFX) window.BackstreetSFX.playGameLock();
        if (this.score > 0) {
          this.onScoreUpdate({
            score: this.score,
            best: this.best,
            lines: this.lines,
            cleared: false
          });
        }
      }

      this.spawnNext();
      this.render();
    }

    syncBest() {
      if (this.score > this.best) {
        this.best = this.score;
        this.saveBest(this.best);
      }
    }

    getGhostY() {
      if (!this.current) return 0;
      let gy = this.current.y;
      while (!this.collides(this.current.matrix, this.current.x, gy + 1)) {
        gy += 1;
      }
      return gy;
    }

    drawBlock(ctx, x, y, size, color, ghost) {
      if (ghost) {
        ctx.strokeStyle = 'rgba(247, 244, 233, 0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
        return;
      }
      ctx.fillStyle = color;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      // Crisp 8-bit bevel highlight + shadow
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.fillRect(x + 1, y + 1, size - 2, 3);
      ctx.fillRect(x + 1, y + 1, 3, size - 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fillRect(x + 1, y + size - 4, size - 2, 3);
      ctx.fillRect(x + size - 4, y + 1, 3, size - 2);
    }

    renderNext() {
      if (!this.nextCtx || !this.next) return;
      const ctx = this.nextCtx;
      ctx.fillStyle = '#0B0C0F';
      ctx.fillRect(0, 0, 72, 48);
      const m = this.next.matrix;
      const mini = 12;
      let minC = 4,
        maxC = 0,
        minR = 4,
        maxR = 0;
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (m[r][c]) {
            if (c < minC) minC = c;
            if (c > maxC) maxC = c;
            if (r < minR) minR = r;
            if (r > maxR) maxR = r;
          }
        }
      }
      const pw = (maxC - minC + 1) * mini;
      const ph = (maxR - minR + 1) * mini;
      const ox = Math.floor((72 - pw) / 2);
      const oy = Math.floor((48 - ph) / 2);
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          if (m[r][c]) {
            this.drawBlock(
              ctx,
              ox + (c - minC) * mini,
              oy + (r - minR) * mini,
              mini,
              this.next.color,
              false
            );
          }
        }
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.fillStyle = '#0B0C0F';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Subtle crisp grid
      ctx.strokeStyle = 'rgba(247, 244, 233, 0.05)';
      ctx.lineWidth = 1;
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * CELL + 0.5, 0);
        ctx.lineTo(c * CELL + 0.5, ROWS * CELL);
        ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * CELL + 0.5);
        ctx.lineTo(COLS * CELL, r * CELL + 0.5);
        ctx.stroke();
      }

      // Locked board blocks
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (this.board[r][c]) {
            this.drawBlock(ctx, c * CELL, r * CELL, CELL, this.board[r][c], false);
          }
        }
      }

      // Active piece + landing ghost
      if (this.current) {
        const ghostY = this.getGhostY();
        const m = this.current.matrix;
        for (let r = 0; r < m.length; r++) {
          for (let c = 0; c < m[r].length; c++) {
            if (!m[r][c]) continue;
            if (ghostY !== this.current.y) {
              this.drawBlock(
                ctx,
                (this.current.x + c) * CELL,
                (ghostY + r) * CELL,
                CELL,
                this.current.color,
                true
              );
            }
            this.drawBlock(
              ctx,
              (this.current.x + c) * CELL,
              (this.current.y + r) * CELL,
              CELL,
              this.current.color,
              false
            );
          }
        }
      }

      // Line clear pixel bursts
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.life -= 1;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
      }
    }

    startLoop() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const step = (now) => {
        if (this.status !== 'playing') {
          this.rafId = null;
          return;
        }
        const delta = Math.min(100, now - this.lastTime);
        this.lastTime = now;
        this.dropAccumulator += delta;

        if (this.dropAccumulator >= this.getDropInterval()) {
          this.dropAccumulator = 0;
          if (!this.collides(this.current.matrix, this.current.x, this.current.y + 1)) {
            this.current.y += 1;
          } else {
            this.lockPiece();
          }
        }

        this.render();
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    updateHUD() {
      if (this.scoreEl) this.scoreEl.textContent = String(this.score);
      if (this.linesEl) this.linesEl.textContent = String(this.lines);
      if (this.bestEl) this.bestEl.textContent = String(this.best);
      if (this.startBtn) {
        this.startBtn.textContent =
          this.status === 'gameover' ? 'PLAY AGAIN ▶' : this.status === 'playing' ? 'RUNNING' : 'START ▶';
      }
      if (this.pauseBtn) {
        this.pauseBtn.disabled = this.status === 'idle' || this.status === 'gameover';
      }
      if (this.canvasShell) {
        this.canvasShell.classList.toggle('is-active', this.status === 'playing');
      }
    }

    showOverlay(title, sub) {
      if (!this.overlayEl) return;
      this.overlayEl.hidden = false;
      if (this.overlayTitleEl) this.overlayTitleEl.textContent = title;
      if (this.overlaySubEl) this.overlaySubEl.textContent = sub;
    }

    hideOverlay() {
      if (this.overlayEl) this.overlayEl.hidden = true;
    }

    bindControls() {
      if (this.startBtn) {
        this.startBtn.addEventListener('click', () => {
          if (this.status === 'paused') {
            this.togglePause();
          } else {
            this.start();
          }
        });
      }

      if (this.pauseBtn) {
        this.pauseBtn.addEventListener('click', () => this.togglePause());
      }

      if (this.resetBtn) {
        this.resetBtn.addEventListener('click', () => this.reset());
      }

      // Keyboard controls: ONLY prevent scrolling when game is actively playing!
      window.addEventListener('keydown', (e) => {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        if (this.status !== 'playing') {
          if (this.status === 'paused' && (e.key === 'p' || e.key === 'P')) {
            e.preventDefault();
            this.togglePause();
          }
          return;
        }

        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.move(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.move(1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.rotate();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.softDrop();
        } else if (e.code === 'Space' || e.key === ' ') {
          e.preventDefault();
          this.hardDrop();
        } else if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          this.togglePause();
        }
      });

      // On-screen Touch & Pointer controls
      this.touchButtons.forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.status === 'idle' || this.status === 'gameover') {
            this.start();
          } else if (this.status === 'paused') {
            this.togglePause();
          }
          const action = btn.dataset.stackerAction;
          if (action === 'left') this.move(-1);
          else if (action === 'right') this.move(1);
          else if (action === 'rotate') this.rotate();
          else if (action === 'down') this.softDrop();
          else if (action === 'drop') this.hardDrop();
        });
      });
    }
  }

  window.BackstreetStacker = BackstreetStacker;
})();
