/**
 * SEQUENCE — the scroll-scrubbed henshin.
 *
 * 300 JPEG frames (~5.2 MB total) are decoded up-front and painted to a canvas
 * on demand. Decoding up-front is the whole point: a scrub that has to fetch
 * mid-gesture stutters, and a stuttering transformation is a broken one.
 */

const FRAME_COUNT = 300;
const CONCURRENCY = 12; // enough to saturate the connection, not enough to thrash it

const framePath = (i) => `./frames/frame-${String(i).padStart(3, '0')}.jpg`;

export class Sequence {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.frames = new Array(FRAME_COUNT);
    this.current = -1;
    this.count = FRAME_COUNT;

    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize, { passive: true });
  }

  /**
   * Decode every frame, reporting 0..1 progress.
   * A frame that fails to decode resolves to null rather than rejecting —
   * one bad JPEG should not take the whole page down with it.
   */
  async load(onProgress) {
    let done = 0;
    let next = 0;

    const worker = async () => {
      while (next < FRAME_COUNT) {
        const i = next++;
        this.frames[i] = await this._decode(framePath(i + 1));
        done++;
        onProgress?.(done / FRAME_COUNT);
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, FRAME_COUNT) }, worker)
    );

    this.resize();
    this.render(0);
  }

  _decode(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /** Match the backing store to the CSS box × DPR so frames stay crisp. */
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
  }

  _onResize() {
    this.resize();
    if (this.current >= 0) this._paint(this.frames[this.current]);
  }

  /** Paint frame `i` (0-indexed). No-ops if we're already showing it. */
  render(i) {
    const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(i)));
    if (idx === this.current) return;

    const img = this.frames[idx];
    if (!img) return; // not decoded yet, or failed — keep the last good frame

    this.current = idx;
    this._paint(img);
  }

  /** object-fit: cover, done by hand. */
  _paint(img) {
    if (!img) return;
    const { ctx, canvas } = this;
    const cw = canvas.width;
    const ch = canvas.height;

    const scale = Math.max(cw / img.width, ch / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    const x = (cw - w) / 2;
    const y = (ch - h) / 2;

    ctx.fillStyle = '#07060d';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, x, y, w, h);
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
  }
}
