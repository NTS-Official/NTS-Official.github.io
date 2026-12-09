const duration = 600;
const stretchEasing = 'cubic-bezier(0.9, 0.1, 1, 0.2)';
const contractEasing = 'cubic-bezier(0.1, 0.9, 0.2, 1)';

export interface IndicatorPosition {
  bounds: DOMRect;
  pane: DOMRect;
}

type PaneBounds = { left: number; top: number; width: number; height: number };
let activeMotion: {
  indicator: Element;
  tracks: { element: HTMLElement; animation: Animation }[];
} | undefined;

export function finishFluentIndicator() {
  const motion = activeMotion;
  if (!motion) return;
  activeMotion = undefined;
  motion.indicator.removeAttribute('data-fluent-indicator-moving');
  for (const { element, animation } of motion.tracks) {
    animation.cancel();
    element.remove();
  }
}

function paneBounds({ bounds, pane }: IndicatorPosition): PaneBounds {
  return {
    left: bounds.left - pane.left,
    top: bounds.top - pane.top,
    width: bounds.width,
    height: bounds.height,
  };
}

function frame({ left, top, width, height }: PaneBounds): Keyframe {
  return { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` };
}

function collapsed(bounds: PaneBounds, fromTop: boolean): PaneBounds {
  return bounds.width > bounds.height
    ? { ...bounds, left: bounds.left + bounds.width / 2, width: 0 }
    : { ...bounds, top: bounds.top + (fromTop ? 0 : bounds.height), height: 0 };
}

export function animateFluentIndicator(indicator: Element, previous: IndicatorPosition, next: IndicatorPosition) {
  const pane = indicator.closest('#site-nav');
  if (!pane) return;
  const from = paneBounds(previous);
  const to = paneBounds(next);
  const horizontal = to.width > to.height;
  const sameLevel = horizontal === (from.width > from.height)
    && Math.abs(horizontal ? from.top - to.top : from.left - to.left) < 1;

  let tracks: Keyframe[][];
  if (sameLevel) {
    // WinUI swaps the anchored edge at one third, when the capsule spans both items.
    const extended = { ...to };
    if (horizontal) {
      extended.left = Math.min(from.left, to.left);
      extended.width = Math.max(from.left + from.width, to.left + to.width) - extended.left;
    } else {
      extended.top = Math.min(from.top, to.top);
      extended.height = Math.max(from.top + from.height, to.top + to.height) - extended.top;
    }
    tracks = [[
      { ...frame(from), easing: stretchEasing },
      { ...frame(extended), offset: 0.333, easing: contractEasing },
      frame(to),
    ]];
  } else {
    const movingDown = from.top < to.top;
    tracks = [
      [{ ...frame(from), easing: 'ease' }, frame(collapsed(from, !movingDown))],
      [{ ...frame(collapsed(to, movingDown)), easing: 'ease' }, frame(to)],
    ];
  }

  finishFluentIndicator();
  indicator.setAttribute('data-fluent-indicator-moving', '');
  const motion = {
    indicator,
    tracks: tracks.map((frames) => {
      const element = document.createElement('span');
      element.className = 'fluent-indicator-track';
      element.setAttribute('aria-hidden', 'true');
      pane.append(element);
      const animation = element.animate(frames, { duration, fill: 'both' });
      return { element, animation };
    }),
  };
  activeMotion = motion;
  void Promise.allSettled(motion.tracks.map(({ animation }) => animation.finished)).then(() => {
    if (activeMotion === motion) finishFluentIndicator();
  });
}
