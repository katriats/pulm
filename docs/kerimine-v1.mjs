export function wheelDistance(event, viewportHeight) {
  const scale = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? viewportHeight : 1;
  return Math.max(-viewportHeight * 3, Math.min(viewportHeight * 3, event.deltaY * scale));
}

export function nextScrollTarget(position, target, distance, maximum) {
  const remaining = target - position;
  const base = remaining && Math.sign(remaining) !== Math.sign(distance) ? position : target;
  return Math.max(0, Math.min(maximum, base + distance));
}

export function enableSmoothWheel(win) {
  const preference = win.matchMedia('(prefers-reduced-motion: reduce)');
  const root = win.document.scrollingElement;
  if (!root || !win.requestAnimationFrame) return;

  let target = win.scrollY;
  let written = win.scrollY;
  let animated = win.scrollY;
  let frame = 0;
  let previousTime = 0;

  function stop() {
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
    target = written = animated = win.scrollY;
    previousTime = 0;
  }

  function tick(time) {
    const elapsed = Math.min(32, Math.max(1, time - previousTime));
    previousTime = time;
    const remaining = target - animated;
    animated = Math.abs(remaining) < 1 ? target : animated + remaining * (1 - Math.exp(-elapsed / 75));
    win.scrollTo({ top: animated, behavior: 'instant' });
    written = win.scrollY;
    if (animated === target) {
      win.scrollTo({ top: target, behavior: 'instant' });
      stop();
    } else {
      frame = win.requestAnimationFrame(tick);
    }
  }

  function onWheel(event) {
    if (preference.matches || !event.cancelable || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    // Leave fine-grained trackpad gestures and scrolling inside dialogs to the browser.
    if (!frame && event.deltaMode === 0 && Math.abs(event.deltaY) < 40) return;
    for (const element of event.composedPath()) {
      if (!(element instanceof win.Element) || element === root || element === win.document.body) continue;
      if (element.matches('dialog, input, textarea, select')) return;
      const overflow = win.getComputedStyle(element).overflowY;
      if ((overflow === 'auto' || overflow === 'scroll') && element.scrollHeight > element.clientHeight) return;
    }
    const maximum = Math.max(0, root.scrollHeight - win.innerHeight);
    const position = win.scrollY;
    if (!frame) target = position;
    const next = nextScrollTarget(position, target, wheelDistance(event, win.innerHeight), maximum);
    if (next === target && !frame) return;
    event.preventDefault();
    target = next;
    if (!frame) {
      written = animated = position;
      previousTime = win.performance.now();
      frame = win.requestAnimationFrame(tick);
    }
  }

  function onScroll() {
    if (frame && Math.abs(win.scrollY - written) > 2) stop();
  }

  win.addEventListener('wheel', onWheel, { passive: false });
  win.addEventListener('scroll', onScroll, { passive: true });
  for (const event of ['pointerdown', 'keydown', 'resize', 'pagehide']) win.addEventListener(event, stop, { passive: true });
  preference.addEventListener('change', stop);
}

if (typeof window !== 'undefined') enableSmoothWheel(window);
