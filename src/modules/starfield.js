/**
 * BLACK SPACE — a 3D particle dust field.
 *
 * Two layers: fine cold dust (many, small, dim) and violet embers (few, large,
 * bright). The parallax between them is what sells depth — a single layer of
 * points always reads as a flat texture, no matter how many you throw at it.
 */

import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  BufferGeometry,
  BufferAttribute,
  Points,
  PointsMaterial,
  CanvasTexture,
  AdditiveBlending,
  Color,
} from 'three';

const DUST_COUNT = 4200;
const EMBER_COUNT = 260;
const FIELD = 900; // half-extent of the cube particles are scattered through

/** A soft radial dot, drawn once into a canvas. Cheaper and sharper than a PNG. */
function makeSprite() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');

  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.55, 'rgba(190,140,255,0.35)');
  grad.addColorStop(1.0, 'rgba(190,140,255,0)');

  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);

  const tex = new CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function makeLayer(count, { size, opacity, palette, sprite }) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new Color();

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * FIELD * 2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * FIELD * 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * FIELD * 2;

    color.set(palette[(Math.random() * palette.length) | 0]);
    // Vary brightness per-particle so the field doesn't read as one flat tone.
    const v = 0.45 + Math.random() * 0.55;
    colors[i * 3 + 0] = color.r * v;
    colors[i * 3 + 1] = color.g * v;
    colors[i * 3 + 2] = color.b * v;
  }

  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(positions, 3));
  geo.setAttribute('color', new BufferAttribute(colors, 3));

  const mat = new PointsMaterial({
    size,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: AdditiveBlending,
    sizeAttenuation: true,
  });

  return new Points(geo, mat);
}

export class Starfield {
  constructor(canvas) {
    this.canvas = canvas;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.pointer = { x: 0, y: 0 };
    this.target = { x: 0, y: 0 };
    this.scrollY = 0;

    this.scene = new Scene();
    this.camera = new PerspectiveCamera(62, window.innerWidth / window.innerHeight, 1, 3000);
    this.camera.position.z = 620;

    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);

    const sprite = makeSprite();

    this.dust = makeLayer(DUST_COUNT, {
      size: 2.6,
      opacity: 0.55,
      palette: ['#ffffff', '#c7d2fe', '#94a3b8', '#e9d5ff'],
      sprite,
    });

    this.embers = makeLayer(EMBER_COUNT, {
      size: 9,
      opacity: 0.85,
      palette: ['#a855f7', '#c084fc', '#8b5cf6', '#e9d5ff'],
      sprite,
    });

    this.scene.add(this.dust, this.embers);

    this._onResize = this._onResize.bind(this);
    this._onPointer = this._onPointer.bind(this);
    this._onScroll = this._onScroll.bind(this);
    this._tick = this._tick.bind(this);

    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('pointermove', this._onPointer, { passive: true });
    window.addEventListener('scroll', this._onScroll, { passive: true });

    this._onResize();
    this.renderer.setAnimationLoop(this._tick);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
  }

  _onPointer(e) {
    // Normalized to [-1, 1]; the field leans *away* from the cursor.
    this.target.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.target.y = (e.clientY / window.innerHeight) * 2 - 1;
  }

  _onScroll() {
    this.scrollY = window.scrollY || 0;
  }

  _tick(time) {
    const t = time * 0.001;

    if (!this.reduced) {
      // Lerp toward the cursor so the parallax has weight instead of snapping.
      this.pointer.x += (this.target.x - this.pointer.x) * 0.035;
      this.pointer.y += (this.target.y - this.pointer.y) * 0.035;

      this.camera.position.x = -this.pointer.x * 55;
      this.camera.position.y = this.pointer.y * 55;

      // Drifting through the field as the page scrolls.
      this.camera.position.z = 620 - this.scrollY * 0.035;
      this.camera.lookAt(0, 0, 0);

      this.dust.rotation.y = t * 0.012;
      this.dust.rotation.x = Math.sin(t * 0.06) * 0.03;

      this.embers.rotation.y = -t * 0.022;
      this.embers.rotation.z = Math.cos(t * 0.05) * 0.04;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointer);
    window.removeEventListener('scroll', this._onScroll);
    this.renderer.dispose();
  }
}
