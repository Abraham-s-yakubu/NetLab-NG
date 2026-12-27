/**
 * Confetti, stamp and buzz. Built with the Web Animations API so nothing needs an
 * inline style, which the Content Security Policy would block.
 */

/** False in Low-data mode or when the device asks for reduced motion. */
export function motionAllowed(win = window) {
  return (
    !win.document.documentElement.classList.contains('low-data') &&
    !win.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function buzz(pattern) {
  if (motionAllowed()) navigator.vibrate?.(pattern);
}

/**
 * Runs `update` so that `source` appears to grow into what replaces it. Browsers
 * without View Transitions, and anyone who has motion off, just get the update.
 * `update` must change the page before it returns.
 */
export function expandFrom(source, update, win = window) {
  if (!motionAllowed(win) || !win.document.startViewTransition) {
    update();
    return;
  }
  source.classList.add('expand-source');
  const transition = win.document.startViewTransition(() => {
    // Only one element may carry the name, and the new screen has it now.
    source.classList.remove('expand-source');
    update();
  });
  // A skipped animation is not an error: the update has still happened.
  transition.ready.catch(() => {});
}

const between = (min, max) => min + Math.random() * (max - min);

function element(className, parent, text = '') {
  const node = document.createElement('div');
  node.className = className;
  node.textContent = text;
  parent.appendChild(node);
  return node;
}

/**
 * Shows a stamp and a burst of confetti over the page, then removes them.
 * Returns a function that removes them early.
 */
export function celebrate({ text, big = false }) {
  if (!motionAllowed() || !document.body.animate) return () => {};

  const layer = element('fx-layer', document.body);
  layer.setAttribute('aria-hidden', 'true');

  element('fx-stamp', layer, text).animate(
    [
      { transform: 'translate(-50%, -50%) rotate(-8deg) scale(2.4)', opacity: 0 },
      { transform: 'translate(-50%, -50%) rotate(-8deg) scale(1)', opacity: 1, offset: 0.2 },
      { transform: 'translate(-50%, -50%) rotate(-8deg) scale(1)', opacity: 1, offset: 0.8 },
      { transform: 'translate(-50%, -50%) rotate(-8deg) scale(0.9)', opacity: 0 }
    ],
    { duration: 1300, easing: 'ease-out', fill: 'forwards' }
  );

  // Only transform and opacity move, which stays smooth on cheap phones.
  const pieces = big ? 60 : 28;
  for (let i = 0; i < pieces; i++) {
    const x = between(-48, 48);
    const lift = between(-35, -8);
    element(`fx-piece fx-colour-${i % 5}`, layer).animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${x * 0.7}vw, ${lift}vh) rotate(${between(90, 360)}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${x}vw, ${between(30, 60)}vh) rotate(${between(360, 900)}deg)`, opacity: 0 }
      ],
      { duration: between(900, 1500), easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)', fill: 'forwards' }
    );
  }

  const timer = setTimeout(() => layer.remove(), 1600);
  return () => {
    clearTimeout(timer);
    layer.remove();
  };
}
