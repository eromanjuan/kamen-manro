/**
 * KAMEN RIDER OF BLACK SPACE
 * Portfolio — Roman Juan G. Eugenio
 *
 * Boot order matters:
 *   1. Black space comes online immediately (it's cheap, and an empty page is a dead page).
 *   2. The 300 henshin frames decode behind the boot curtain.
 *   3. Only once every frame is resident do we wire up the scroll and lift the curtain —
 *      scrubbing into undecoded frames is the one thing that would make this feel broken.
 */

import './style.css';
import gsap from 'gsap';
import { Starfield } from './modules/starfield.js';
import { Sequence } from './modules/sequence.js';
import { initScroll } from './modules/scroll.js';

const $ = (id) => document.getElementById(id);

/* Land at the top on reload — otherwise the browser restores mid-henshin. */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

document.getElementById('year').textContent = new Date().getFullYear();

/* ─── 1. Black space ─────────────────────────────────────────── */
const starfield = new Starfield($('starfield'));

/* ─── 2. Decode the transformation ───────────────────────────── */
const sequence = new Sequence($('sequence'));

const boot = $('boot');
const bootBar = $('boot-bar');
const bootPct = $('boot-pct');
const bootRing = $('boot-ring');
const bootStatus = $('boot-status');
const bootSub = $('boot-sub');

const RING_LENGTH = 238.76; // 2πr, r = 38

const BOOT_MESSAGES = [
  [0.0, 'DECRYPTING SEQUENCE'],
  [0.3, 'RECONSTRUCTING FRAMES'],
  [0.65, 'CALIBRATING DRIVE'],
  [0.92, 'SYSTEM READY'],
];

function setBootProgress(p) {
  const pct = Math.round(p * 100);
  bootBar.style.width = `${pct}%`;
  bootPct.textContent = `${String(pct).padStart(3, '0')}%`;
  bootRing.style.strokeDashoffset = String(RING_LENGTH * (1 - p));

  let msg = BOOT_MESSAGES[0][1];
  for (const [at, text] of BOOT_MESSAGES) if (p >= at) msg = text;
  bootStatus.textContent = msg;
}

async function start() {
  await sequence.load(setBootProgress);

  bootSub.textContent = 'HENSHIN SEQUENCE ARMED';

  /* ─── 3. Wire the scroll, then lift the curtain ────────────── */
  initScroll(sequence);

  const tl = gsap.timeline();
  tl.to('#boot-sigil', { scale: 1.25, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0)
    .to(boot, { opacity: 0, duration: 0.8, ease: 'power2.inOut' }, 0.25)
    .set(boot, { display: 'none' })
    // The interface comes online: nav and stage arrive after the curtain, not with it.
    .from('#nav', { yPercent: -100, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.5)
    // Opacity/blur only — `scale` belongs to the scrub timeline, and animating it
    // from two places means the feed lands at the wrong size.
    .from('#feed', { opacity: 0, filter: 'blur(14px)', duration: 1.2, ease: 'power3.out' }, 0.5)
    // Act I is revealed here, not by the scrub timeline — it must be legible on landing.
    .to(
      '.hero-card[data-card="1"]',
      { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' },
      0.7
    )
    .from('#scroll-cue', { opacity: 0, y: 16, duration: 0.6 }, 1.2);
}

start();

/* Free the GPU if the tab is torn down mid-render. */
window.addEventListener('pagehide', () => {
  starfield.destroy();
  sequence.destroy();
});
