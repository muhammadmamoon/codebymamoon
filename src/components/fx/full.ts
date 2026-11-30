/**
 * Full-mode motion layer (desktop ≥768px, >4 cores, motion allowed). Loaded as its own chunk by <Motion />.
 * Everything here enhances content that is already in the HTML; reverting it leaves the page intact.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const HEADER_OFFSET = 80;
const SECTION_LANDING = 56;
const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEFXZ';
const rand = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel) as NodeListOf<T>);

export function initFull(): () => void {
  const html = document.documentElement;
  const disposers: Array<() => void> = [];
  const on = <K extends keyof DocumentEventMap>(target: Document | HTMLElement | Window, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
    target.addEventListener(type, fn as EventListener, opts);
    disposers.push(() => target.removeEventListener(type, fn as EventListener, opts));
  };

  /* ---------------- Lenis smooth scroll, driven by the GSAP ticker ---------------- */
  const lenis = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const booting = html.hasAttribute('data-boot');
  const introDelay = booting ? 1.25 : 0.15;
  if (booting) {
    lenis.stop();
    const t = window.setTimeout(() => lenis.start(), 1300);
    disposers.push(() => window.clearTimeout(t));
  }

  /* Anchor links → smooth scroll with header offset, then move focus to the section for keyboard users. */
  on(document, 'click', (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href^="#"], a[href^="/#"]');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    if (href.startsWith('/#') && window.location.pathname !== '/') return;
    const id = href.split('#')[1];
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    // Sections have generous top padding, so land slightly into it: the heading sits ~120px under the header.
    lenis.scrollTo(id === 'home' ? 0 : target, { offset: SECTION_LANDING, duration: 1.1 });
    history.pushState(null, '', `#${id}`);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  const ctx = gsap.context(() => {
    /* ---------------- Hero headline: character scramble-in ---------------- */
    // The real <h1> is never split or re-laid-out (no layout shift, screen readers read it untouched). An aria-hidden
    // copy is laid exactly over it, split into chars with locked widths, scrambled in, then removed. While it plays,
    // the real headline's text is transparent (a colour change, not a layout change).
    const title = document.querySelector<HTMLElement>('[data-hero-title]');
    if (title && title.offsetParent instanceof HTMLElement) {
      const overlay = title.cloneNode(true) as HTMLElement;
      overlay.removeAttribute('id');
      overlay.removeAttribute('data-hero-title');
      overlay.setAttribute('aria-hidden', 'true');
      Object.assign(overlay.style, {
        position: 'absolute',
        left: `${title.offsetLeft}px`,
        top: `${title.offsetTop}px`,
        width: `${title.offsetWidth}px`,
        maxWidth: 'none',
        margin: '0',
        pointerEvents: 'none',
      });
      title.offsetParent.appendChild(overlay);
      title.style.color = 'transparent';

      const split = SplitText.create(overlay, { type: 'words,chars', aria: 'none' });
      const chars = split.chars as HTMLElement[];
      const finals = chars.map((c) => c.textContent ?? '');
      chars.forEach((c) => {
        c.style.width = `${c.getBoundingClientRect().width}px`; // glyph swaps can't move neighbours
        c.style.textAlign = 'center';
      });
      const timers: number[] = [];
      const finish = () => {
        timers.forEach((t) => window.clearTimeout(t));
        overlay.remove();
        title.style.color = '';
      };
      gsap.fromTo(
        chars,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.04,
          delay: introDelay,
          stagger: { each: 0.022 },
          ease: 'none',
          onStart() {
            // Each char flickers through 4 random glyphs before settling (≈130ms per char; text only, no screen flash).
            chars.forEach((c, i) => {
              const start = i * 22;
              for (let k = 0; k < 4; k++) timers.push(window.setTimeout(() => (c.textContent = rand()), start + k * 32));
              timers.push(
                window.setTimeout(() => {
                  c.textContent = finals[i];
                  if (Math.random() < 0.08) gsap.fromTo(c, { color: '#FF2D2D' }, { color: '#EDEDED', duration: 0.5 });
                }, start + 130),
              );
            });
          },
          onComplete: () => {
            timers.push(window.setTimeout(finish, 650));
          },
        },
      );
      disposers.push(finish);
    }

    /* ---------------- Section headings: rise + one 220ms RGB-split glitch ---------------- */
    $$('[data-glitch]').forEach((h) => {
      gsap.from(h, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: h,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            h.classList.add('is-glitching');
            window.setTimeout(() => h.classList.remove('is-glitching'), 260);
          },
        },
      });
    });

    /* ---------------- Reveals ---------------- */
    const reveal = $$('[data-reveal]').filter((el) => !el.closest('[data-hscroll]'));
    reveal.forEach((el) => {
      if (el.dataset.reveal === 'clip') gsap.set(el, { clipPath: 'inset(0% 0% 100% 0%)', opacity: 1 });
      else gsap.set(el, { opacity: 0, y: 26 });
    });
    ScrollTrigger.batch(reveal, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1,
          ease: 'expo.out',
          stagger: 0.09,
          onComplete() {
            (batch as HTMLElement[]).forEach((b) => {
              b.classList.add('is-visible');
              gsap.set(b, { clearProps: 'clipPath' });
            });
          },
        }),
    });

    /* ---------------- Pricing: monitor power-on, once ---------------- */
    $$('[data-power]').forEach((el, i) => {
      gsap.set(el, { opacity: 0 });
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          window.setTimeout(() => {
            gsap.set(el, { opacity: 1 });
            el.classList.add('power-on');
          }, i * 140);
        },
      });
    });

    /* ---------------- Count-up for numbers in results ---------------- */
    $$('[data-count]').forEach((el) => {
      const raw = el.dataset.count ?? '0';
      const end = parseFloat(raw);
      const decimals = (raw.split('.')[1] ?? '').length;
      const state = { v: 0 };
      ScrollTrigger.create({
        trigger: el.closest('[data-hscroll]') ?? el,
        start: 'top 75%',
        once: true,
        onEnter: () =>
          gsap.to(state, {
            v: end,
            duration: 1.4,
            ease: 'power3.out',
            onUpdate: () => (el.textContent = state.v.toFixed(decimals)),
          }),
      });
    });

    /* ---------------- Testimonials: fragmented-text reveal ---------------- */
    $$('[data-fragment]').forEach((el) => {
      SplitText.create(el, {
        type: 'words',
        aria: 'auto',
        onSplit: (self) =>
          gsap.from(self.words, {
            opacity: 0,
            x: () => gsap.utils.random(-14, 14),
            y: () => gsap.utils.random(-8, 8),
            duration: 0.6,
            ease: 'expo.out',
            stagger: { each: 0.02, from: 'random' },
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }),
      });
    });

    /* ---------------- Contact: type the command, then pulse the CTA once ---------------- */
    const typeEl = document.querySelector<HTMLElement>('[data-type]');
    if (typeEl) {
      const full = typeEl.textContent ?? '';
      const cta = document.querySelector<HTMLElement>('[data-track="book_call_contact"]');
      ScrollTrigger.create({
        trigger: typeEl,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          typeEl.setAttribute('aria-label', full);
          typeEl.textContent = '';
          typeEl.classList.add('caret');
          const state = { n: 0 };
          gsap.to(state, {
            n: full.length,
            duration: full.length * 0.045,
            ease: 'none',
            onUpdate: () => (typeEl.textContent = full.slice(0, Math.round(state.n))),
            onComplete: () => {
              window.setTimeout(() => typeEl.classList.remove('caret'), 900);
              cta?.classList.add('pulse-once');
            },
          });
        },
      });
    }
  });

  /* ---------------- Breakpoint-specific: pinned case studies + circuit trace ---------------- */
  const mm = gsap.matchMedia();

  mm.add('(min-width: 1024px)', () => {
    const wrap = document.querySelector<HTMLElement>('[data-hscroll]');
    const track = wrap?.querySelector<HTMLElement>('.hscroll-track');
    if (wrap && track) {
      wrap.classList.add('hscroll-on');
      const cards = $$('.hscroll-card', wrap);
      gsap.set(cards, { opacity: 1 });
      cards.forEach((c) => c.classList.add('is-visible'));
      const distance = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: () => `top top+=${HEADER_OFFSET + 16}`,
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      // Keyboard: tabbing into a card scrolls the page to where that card is in view.
      const onFocus = (e: FocusEvent) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>('.hscroll-card');
        const st = tween.scrollTrigger;
        if (!card || !st) return;
        const p = Math.min(1, card.offsetLeft / Math.max(1, distance()));
        lenis.scrollTo(st.start + (st.end - st.start) * p, { duration: 0.6 });
      };
      wrap.addEventListener('focusin', onFocus);
      return () => {
        wrap.removeEventListener('focusin', onFocus);
        wrap.classList.remove('hscroll-on');
      };
    }
  });

  mm.add('(max-width: 1023px)', () => {
    // Below 1024 the cards are a vertical stack: plain reveals.
    const cards = $$('[data-hscroll] [data-reveal]');
    cards.forEach((c) => {
      // fromTo with explicit targets: the pre-ready CSS makes the computed opacity 0, so a plain from() would animate 0 → 0.
      gsap.fromTo(
        c,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } },
      );
    });
  });

  const circuit = (vertical: boolean) => () => {
    const section = document.querySelector<HTMLElement>('[data-circuit-section]');
    if (!section) return;
    const steps = $$('[data-step]', section);
    const n = steps.length;
    const light = (p: number) => steps.forEach((s, i) => s.classList.toggle('is-lit', p >= (i + 0.5) / n - 0.06));
    const common = { trigger: section.querySelector('ol'), start: 'top 75%', end: 'bottom 55%', scrub: 0.6, onUpdate: (st: ScrollTrigger) => light(st.progress) };
    if (vertical) {
      const line = section.querySelector<HTMLElement>('[data-circuit-line]');
      if (line) gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: common });
    } else {
      const path = section.querySelector<SVGPathElement>('[data-circuit-path]');
      if (path) {
        const len = path.getTotalLength();
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: common });
      }
    }
    return () => steps.forEach((s) => s.classList.remove('is-lit'));
  };
  mm.add('(min-width: 1024px)', circuit(false));
  mm.add('(max-width: 1023px)', circuit(true));

  /* ---------------- Pointer effects (fine pointers only) ---------------- */
  if (window.matchMedia('(pointer: fine)').matches) {
    // Custom cursor: dot + trailing ring that grows and turns red over interactive elements.
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(dot, ring);
    html.classList.add('has-cursor');
    gsap.set([dot, ring], { x: -100, y: -100 });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
    on(window, 'pointermove', (e: PointerEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    });
    on(document, 'pointerover', (e: PointerEvent) => {
      const hit = (e.target as Element).closest?.('a, button, summary, [data-magnetic], label, input, textarea');
      ring.classList.toggle('is-active', Boolean(hit));
    });
    on(document, 'pointerleave', () => gsap.set([dot, ring], { x: -100, y: -100 }));
    disposers.push(() => {
      dot.remove();
      ring.remove();
      html.classList.remove('has-cursor');
    });

    // Magnetic CTAs.
    $$('[data-magnetic]').forEach((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      on(el, 'pointermove', (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.22);
        my((e.clientY - (r.top + r.height / 2)) * 0.32);
      });
      on(el, 'pointerleave', () => {
        mx(0);
        my(0);
      });
    });

    // Slight 3D tilt on service modules.
    $$('[data-tilt]').forEach((el) => {
      gsap.set(el, { transformPerspective: 1100 });
      const rX = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const rY = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      on(el, 'pointermove', (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        rY(((e.clientX - r.left) / r.width - 0.5) * 5);
        rX(-((e.clientY - r.top) / r.height - 0.5) * 5);
      });
      on(el, 'pointerleave', () => {
        rX(0);
        rY(0);
      });
    });

    // Nav links scramble their letters on hover (aria-label keeps the real name for screen readers).
    $$('[data-scramble]').forEach((el) => {
      const label = el.textContent ?? '';
      let timer = 0;
      on(el, 'pointerenter', () => {
        window.clearInterval(timer);
        let frame = 0;
        timer = window.setInterval(() => {
          frame++;
          const done = Math.floor(frame / 2);
          el.textContent = label
            .split('')
            .map((ch, i) => (i < done || ch === ' ' ? ch : rand()))
            .join('');
          if (done >= label.length) {
            window.clearInterval(timer);
            el.textContent = label;
          }
        }, 28);
      });
      disposers.push(() => {
        window.clearInterval(timer);
        el.textContent = label;
      });
    });
  }

  /* Recalculate once fonts and images have settled; honour an initial #hash. */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  on(window, 'load', () => ScrollTrigger.refresh(), { once: true });
  if (window.location.hash.length > 1) {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) window.setTimeout(() => lenis.scrollTo(target, { offset: SECTION_LANDING, immediate: true }), 50);
  }

  html.classList.add('fx-ready');

  return () => {
    disposers.forEach((d) => d());
    mm.revert();
    ctx.revert();
    gsap.ticker.remove(tick);
    lenis.destroy();
    html.classList.remove('fx-ready');
  };
}
