/**
 * @file
 * Count-up animation for the Figure component's stat number.
 *
 * Progressive enhancement: the number is server-rendered as its final
 * value, so the component is fully usable without JS. When this behavior
 * runs, it resets the number to 0 and counts it up once the element
 * scrolls into view, unless the user prefers reduced motion — in which
 * case the final value is left untouched and nothing animates.
 *
 * Also skipped inside the Drupal Canvas editor surface: Canvas re-renders
 * components on every edit, and re-running a rAF loop + IntersectionObserver
 * per instance on each of those re-renders is a real performance drag.
 * Canvas's own live-preview iframe (which mirrors the frontend) and the
 * public frontend itself both still animate normally — only the editor's
 * own canvas is skipped.
 *
 * The number prop is free text (e.g. `48K+`, `$2.9M`, `99%`), not a plain
 * integer, so only the numeric core is counted up — any non-numeric prefix
 * (`$`) and suffix (`K+`, `M`, `%`) are kept static around it instead of
 * being dropped, and decimal precision (e.g. `4.8`) is preserved throughout
 * the animation rather than rounded to a whole number. The digits and signs
 * are those of the text, not those of the visitor's browser language.
 */
((Drupal, once) => {
  const COUNT_UP_DURATION = 1800;
  const NUMBER_PATTERN = /\d(?:[\d.,]*\d)?/;

  const easeOutCubic = (t) => 1 - (1 - t) ** 3;

  // Mirrors lib/currentlyInCanvasEditor.js, duplicated rather than imported:
  // this behavior loads as a classic script (Drupal.behaviors + once), and
  // that helper is only ever used from an ES module (see
  // components/atoms/anchor/anchor.js, which opts into `type: module` via
  // its own libraryOverrides) — module and classic script loading aren't
  // mixed anywhere else in this theme, so this stays a plain script.
  const inCanvasEditor = () =>
    Boolean(
      window.parent &&
      window.parent.drupalSettings &&
      window.parent.drupalSettings.canvas &&
      !window.parent.document.body.querySelector(
        '[class^="_PagePreviewIframe"]',
      ),
    );

  // Finds the signs in a number: `1,200` has a group sign, `3.2` a decimal
  // sign, `1.200,5` has both. One sign before three digits is a group sign.
  const readFormat = (numberText) => {
    const signs = numberText.replace(/\d/g, '');
    const last = signs.slice(-1);
    const digitsAfter = numberText.length - numberText.lastIndexOf(last) - 1;
    const hasBoth = new Set(signs).size > 1;
    const hasDecimals = last !== '' && (hasBoth || digitsAfter !== 3);
    return {
      decimals: hasDecimals ? digitsAfter : 0,
      decimalSign: last,
      groupSign: hasBoth || !hasDecimals ? signs.slice(0, 1) : '',
    };
  };

  const formatCount = (value, { decimals, decimalSign, groupSign }) => {
    const [whole, rest] = value.toFixed(decimals).split('.');
    const number = whole.replace(/\B(?=(\d{3})+$)/g, groupSign);
    return rest ? number + decimalSign + rest : number;
  };

  const animateCountUp = (el, text, target, duration, render) => {
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      if (progress < 1) {
        el.textContent = render(easeOutCubic(progress) * target);
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = text;
      }
    };

    window.requestAnimationFrame(tick);
  };

  Drupal.behaviors.varthemeBs5HorizonaidFigure = {
    attach(context) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      if (inCanvasEditor()) {
        return;
      }

      once(
        'varthemeBs5HorizonaidFigure',
        '[data-count-target]',
        context,
      ).forEach((el) => {
        const raw = el.getAttribute('data-count-target') || '';
        const match = raw.match(NUMBER_PATTERN);
        if (!match) {
          return;
        }

        const numberText = match[0];
        const prefix = raw.slice(0, match.index);
        const suffix = raw.slice(match.index + numberText.length);
        const format = readFormat(numberText);
        const target =
          Number(numberText.replace(/\D/g, '')) / 10 ** format.decimals;
        const render = (value) => prefix + formatCount(value, format) + suffix;

        el.textContent = render(0);

        const observer = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                animateCountUp(el, raw, target, COUNT_UP_DURATION, render);
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.4 },
        );

        observer.observe(el);

        // The number that is printed is never one from the middle of the count.
        window.addEventListener('beforeprint', () => {
          el.textContent = raw;
        });
      });
    },
  };
})(Drupal, once);
