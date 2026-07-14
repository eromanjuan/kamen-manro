# KAMEN RIDER OF BLACK SPACE

Interactive portfolio for **Roman Juan G. Eugenio** — Computer Science, software engineering architectures.

A cosmic / tokusatsu scrolltelling experience. The centerpiece is a **scroll-scrubbed henshin**: 300 frames of transformation, from civilian to the Kamen Rider of Black Space, scrubbed frame-by-frame against scroll position.

## Stack

| Layer | Tech |
|---|---|
| Build | Vite 6 |
| Styling | Tailwind CSS 3 (custom theme in `tailwind.config.js`) |
| Animation | GSAP 3 + ScrollTrigger |
| 3D | Three.js (particle dust field) |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run preview  # serve the production build
```

## How the henshin works

The hero is a **500vh scroll runway** wrapping a `position: sticky` stage. Sticky does the pinning — ScrollTrigger only scrubs, so there's no pin-spacer to fight with.

`src/modules/sequence.js` decodes all 300 JPEGs up front (~5.2 MB) behind the boot curtain, then paints them to a canvas on demand with DPR-aware `object-fit: cover` math. Decoding up front is deliberate: a scrub that fetches mid-gesture stutters, and a stuttering transformation is a broken one.

`src/modules/scroll.js` drives **one** scrubbed timeline that owns the frames, the title cards, the aura, and the HUD telemetry together — they physically cannot desync. (Doing this with four separate triggers is how you get the text landing before the armor does.)

## Structure

```
index.html              markup + all sections
src/
  main.js               boot sequence → starfield → scroll
  style.css             Tailwind layers + HUD primitives
  modules/
    sequence.js         300-frame scrubber
    starfield.js        Three.js dust field w/ mouse parallax
    scroll.js           GSAP ScrollTrigger choreography
public/
  frames/               frame-001.jpg … frame-300.jpg
  favicon.svg
```

## Sections

1. **Hero** — the henshin. Scroll to transform.
2. **Cybernetic Core** — background, doctrine.
3. **Enabler Drives** — Java, C++, Python, HTML/CSS, Backend & Data Storage.
4. **Mission Logs** — THE ESSCORE tabulation system, institutional systems, roles.
5. **Transmission** — contact.

## Notes

- Respects `prefers-reduced-motion` — the field stops drifting and the scrub goes rigid.
- The contact link in `#transmission` is a placeholder (`hello@example.com`) — swap it for a real address.
- Mission Log copy is written to structure; fill in real dates, orgs, and links.
