import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';

const appearanceAttributes = [
  'data-auto-platform', 'data-platform-preference', 'data-platform-theme', 'data-color-mode',
];
const indicatorSelector = '.site-nav-indicator';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let previousIndicator: DOMRect | undefined;
let focusContent = false;

document.addEventListener('astro:before-swap', (event) => {
  const { newDocument, navigationType, to } = event as TransitionBeforeSwapEvent;
  const destination = newDocument.documentElement;
  for (const name of appearanceAttributes) {
    const value = document.documentElement.getAttribute(name);
    if (value !== null) destination.setAttribute(name, value);
  }

  const shell = document.querySelector('.site-shell');
  newDocument.querySelector('.site-shell')?.toggleAttribute('data-nav-collapsed', shell?.hasAttribute('data-nav-collapsed') ?? false);

  document.querySelector<HTMLDialogElement>('.appearance-dialog[open]')?.close();
  focusContent = navigationType !== 'traverse' && !to.hash && document.activeElement?.matches('a[href]') === true;
  previousIndicator = undefined;
  if (reducedMotion.matches) return;

  const currentIndicator = document.querySelector(indicatorSelector);
  const nextIndicator = newDocument.querySelector(indicatorSelector);
  if (currentIndicator?.parentElement?.getAttribute('href') !== nextIndicator?.parentElement?.getAttribute('href')) {
    previousIndicator = currentIndicator?.getBoundingClientRect();
  }
});

document.addEventListener('astro:after-swap', () => {
  if (focusContent) document.querySelector<HTMLElement>('#main-content')?.focus({ preventScroll: true });
  focusContent = false;

  const indicator = document.querySelector(indicatorSelector);
  const previous = previousIndicator;
  previousIndicator = undefined;
  if (!indicator || !previous?.width || !previous.height || reducedMotion.matches) return;

  const target = indicator.getBoundingClientRect();
  if (!target.width || !target.height) return;

  const x = previous.left - target.left;
  const y = previous.top - target.top;
  const scaleX = previous.width / target.width;
  const scaleY = previous.height / target.height;
  if (Math.abs(x) < 1 && Math.abs(y) < 1 && scaleX === 1 && scaleY === 1) return;

  indicator.animate(
    [{ transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})` }, { transform: 'none' }],
    { duration: 250, easing: 'cubic-bezier(0.2, 0.75, 0.2, 1)' },
  );
});
