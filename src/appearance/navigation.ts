import { swapFunctions, type TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { playFluentSound, prepareFluentAudio } from './fluent-audio';

const appearanceAttributes = [
  'data-auto-platform', 'data-platform-preference', 'data-platform-theme', 'data-color-mode',
];
const indicatorSelector = '.site-nav-indicator';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let previousIndicator: DOMRect | undefined;
let focusContent = false;
let slideOffset = 36;

document.addEventListener('astro:before-preparation', () => { void prepareFluentAudio(); });

document.addEventListener('astro:before-swap', (event) => {
  const transition = event as TransitionBeforeSwapEvent;
  const { newDocument, navigationType, to, direction } = transition;
  slideOffset = direction === 'back' ? -36 : 36;
  const destination = newDocument.documentElement;
  for (const name of appearanceAttributes) {
    const value = document.documentElement.getAttribute(name);
    if (value !== null) destination.setAttribute(name, value);
  }

  const shell = document.querySelector('.site-shell');
  const nextShell = newDocument.querySelector('.site-shell');
  nextShell?.toggleAttribute('data-nav-collapsed', shell?.hasAttribute('data-nav-collapsed') ?? false);

  document.querySelector<HTMLDialogElement>('.appearance-dialog[open]')?.close();
  focusContent = navigationType !== 'traverse' && !to.hash && document.activeElement?.matches('a[href]') === true;

  const currentNav = shell?.querySelector('#site-nav');
  const nextNav = nextShell?.querySelector('#site-nav');
  const currentLink = currentNav?.querySelector('a[aria-current]');
  const nextLink = nextNav?.querySelector('a[aria-current]');
  const currentIndicator = currentLink?.querySelector(indicatorSelector);
  const nextIndicator = nextLink?.querySelector(indicatorSelector);
  const nextHref = nextLink?.getAttribute('href');
  previousIndicator = undefined;
  if (!reducedMotion.matches && currentLink?.getAttribute('href') !== nextHref) {
    previousIndicator = currentIndicator?.getBoundingClientRect();
  }

  const currentContent = shell?.querySelector<HTMLElement>('.site-main');
  const nextContent = nextShell?.querySelector<HTMLElement>('.site-main');
  if (!shell || !currentNav || !nextNav || !currentContent || !nextContent) return;

  const selectedLink = Array.from(currentNav.querySelectorAll('a')).find(link => link.getAttribute('href') === nextHref);
  if (nextLink && !selectedLink) return;

  // The default swap detaches the fixed navigation with the old body.
  transition.swap = () => {
    swapFunctions.deselectScripts(newDocument);
    swapFunctions.swapRootAttributes(newDocument);
    swapFunctions.swapHeadElements(newDocument);
    swapFunctions.swapBodyElement(nextContent, currentContent);

    shell.setAttribute('data-section', nextShell?.getAttribute('data-section') ?? 'other');
    if (currentLink !== selectedLink) {
      currentLink?.removeAttribute('aria-current');
      currentIndicator?.remove();
      if (nextIndicator) selectedLink?.prepend(nextIndicator);
    }
    const selection = nextLink?.getAttribute('aria-current');
    if (selection) selectedLink?.setAttribute('aria-current', selection);

    // Astro appends a fresh screen-reader announcement after each swap.
    document.body.querySelectorAll(':scope > .astro-route-announcer').forEach(node => node.remove());
  };
});

document.addEventListener('astro:after-swap', () => {
  const content = document.getElementById('main-content');
  if (focusContent) content?.focus({ preventScroll: true });
  focusContent = false;

  const fluent = document.documentElement.dataset.platformTheme === 'fluent';
  if (fluent) {
    void playFluentSound('navigation');
    if (!reducedMotion.matches) {
      content?.animate(
        [{ transform: `translateX(${slideOffset}px)`, opacity: 0.35 }, { transform: 'none', opacity: 1 }],
        { duration: 240, easing: 'cubic-bezier(0.15, 0.8, 0.2, 1)' },
      );
    }
  }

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

  const frames: Keyframe[] = [{ transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})` }];
  if (fluent) {
    const horizontal = Math.abs(x) > Math.abs(y);
    const distance = Math.abs(horizontal ? x : y);
    const length = horizontal ? target.width : target.height;
    const stretch = 1 + Math.min(distance / (length * 3), 1.1);
    const wide = horizontal ? stretch : 1;
    const tall = horizontal ? 1 : stretch;
    const middleX = x * 0.45 - (wide - 1) * target.width / 2;
    const middleY = y * 0.45 - (tall - 1) * target.height / 2;
    frames.push({
      offset: 0.56,
      transform: `translate(${middleX}px, ${middleY}px) scale(${wide}, ${tall})`,
    });
  }
  frames.push({ transform: 'none' });
  indicator.animate(frames, {
    duration: fluent ? 320 : 250,
    easing: fluent ? 'cubic-bezier(0.2, 0.5, 0.2, 1)' : 'cubic-bezier(0.2, 0.75, 0.2, 1)',
  });
});
