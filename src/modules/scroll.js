/**
 * SCROLLTELLING — GSAP + ScrollTrigger.
 *
 * The hero is a 500vh runway wrapping a `position: sticky` stage. Sticky does
 * the pinning (no pin-spacer to fight with); ScrollTrigger only scrubs. One
 * timeline drives the frames, the title cards, the aura and the HUD together so
 * they physically cannot desync — the failure mode of doing this with four
 * separate triggers is the text landing before the armor does.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Narrative beats, keyed to scroll progress (0..1) through the hero. */
const STATES = [
  [0.0, 'STATE: CIVILIAN'],
  [0.34, 'STATE: DRIVE ENGAGED'],
  [0.52, 'STATE: SYNCHRONIZING'],
  [0.74, 'STATE: ARMOR LOCK'],
  [0.9, 'STATE: KAMEN RIDER'],
];

const stateFor = (p) => {
  let label = STATES[0][1];
  for (const [at, text] of STATES) if (p >= at) label = text;
  return label;
};

export function initScroll(sequence) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── HERO: the henshin ──────────────────────────────────── */
  const hudFrame = document.getElementById('hud-frame');
  const hudSync = document.getElementById('hud-sync');
  const hudState = document.getElementById('hud-state');

  const playhead = { frame: 0 };
  const last = sequence.count - 1;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom bottom',
      // A touch of scrub smoothing: the scrub should feel like film on a reel,
      // not like the frames are bolted to the scrollbar.
      scrub: reduced ? true : 0.55,
      onUpdate: (self) => {
        const p = self.progress;
        const f = Math.round(p * last);
        hudFrame.textContent = String(f + 1).padStart(3, '0');
        hudSync.textContent = (p * 100).toFixed(1);
        hudState.textContent = stateFor(p);
        hudState.classList.toggle('text-violet-neon', p >= 0.9);
        hudState.classList.toggle('text-steel-500', p < 0.9);
      },
    },
  });

  // The scrub itself. `ease: none` — any easing here would make the
  // transformation lag the scrollbar, which reads as jank, not style.
  tl.to(
    playhead,
    {
      frame: last,
      ease: 'none',
      duration: 1,
      onUpdate: () => sequence.render(playhead.frame),
    },
    0
  );

  /* Title cards — three acts, cross-faded. */
  const card = (n) => `.hero-card[data-card="${n}"]`;

  // ACT I — the man.
  // Note: no `fromTo` here. Card 1 is already on screen when you land (the boot
  // timeline reveals it), so it only ever needs to leave. A `fromTo` would
  // immediateRender its from-state and blank the headline until you scrolled.
  tl.to(card(1), { opacity: 0, y: -30, filter: 'blur(6px)', duration: 0.06 }, 0.2);

  // ACT II — 変身
  tl.fromTo(
    card(2),
    { opacity: 0, scale: 0.9, filter: 'blur(10px)' },
    { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.06 },
    0.36
  ).to(card(2), { opacity: 0, scale: 1.08, filter: 'blur(8px)', duration: 0.06 }, 0.54);

  // ACT III — the rider. Arrives and stays.
  tl.fromTo(
    card(3),
    { opacity: 0, y: 40, filter: 'blur(12px)' },
    { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.1 },
    0.76
  );

  /* The feed housing: tightens, then breaks its frame on completion. */
  tl.fromTo('#feed', { scale: 0.86 }, { scale: 1, ease: 'power1.inOut', duration: 0.7 }, 0)
    .to('#feed', { scale: 1.07, ease: 'power2.out', duration: 0.3 }, 0.7);

  tl.to(
    '#feed-frame',
    {
      boxShadow: '0 0 140px -10px rgba(168, 85, 247, 0.95)',
      borderColor: 'rgba(192, 132, 252, 0.9)',
      duration: 0.35,
    },
    0.65
  );

  /* Aura: the core coming online behind the feed. */
  tl.to('#hero-aura', { opacity: 1, scale: 1.35, ease: 'power2.in', duration: 0.65 }, 0.35);

  /* Energy discharges at the beats that matter. */
  const burst = (at, peak) => {
    tl.to('#feed-flash', { opacity: peak, duration: 0.012, ease: 'power2.in' }, at).to(
      '#feed-flash',
      { opacity: 0, duration: 0.05, ease: 'power2.out' },
      at + 0.012
    );
  };
  burst(0.36, 0.55); // drive engaged
  burst(0.62, 0.35); // sync
  burst(0.78, 0.85); // armor lock — the big one

  /* Scroll cue retires as soon as you've taken the hint. */
  gsap.to('#scroll-cue', {
    opacity: 0,
    y: 20,
    scrollTrigger: { trigger: '#hero', start: 'top top', end: '8% top', scrub: true },
  });

  /* ─── SECTION REVEALS ────────────────────────────────────── */
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        stagger: 0.09,
        ease: 'power3.out',
      }),
  });

  /* ─── ENABLER DRIVES: meters spin up on entry ────────────── */
  document.querySelectorAll('.drive').forEach((drive) => {
    const fill = drive.querySelector('.drive-fill');
    const level = drive.dataset.level || 80;
    ScrollTrigger.create({
      trigger: drive,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        // CSS owns the transition; we only flip the target.
        requestAnimationFrame(() => {
          fill.style.width = `${level}%`;
        });
      },
    });
  });

  /* ─── NAV: scroll progress rail ──────────────────────────── */
  gsap.to('#nav-progress', {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    },
  });

  /* Fonts change metrics; recompute trigger positions once they land. */
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  return tl;
}
