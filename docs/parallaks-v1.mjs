export function sectionProgress(top, viewportHeight, atPageEnd = false) {
  if (atPageEnd) return 1;
  if (viewportHeight <= 0) return 1;
  const linear = Math.max(0, Math.min(1, (viewportHeight * 0.97 - top) / (viewportHeight * 0.4)));
  return linear * linear * (3 - 2 * linear);
}

export function parallaxOffset(scrollY, heroHeight) {
  if (heroHeight <= 0) return 0;
  return Math.min(24, Math.max(0, Math.min(scrollY, heroHeight)) * 0.065);
}

export function enableParallax(win) {
  const preference = win.matchMedia('(min-width: 761px) and (hover: hover) and (prefers-reduced-motion: no-preference)');
  const doc = win.document;
  const sections = [...doc.querySelectorAll('.info, .location')];
  const hero = doc.querySelector('.hero');
  const art = doc.querySelector('.hero-art');
  if (!sections.length || !hero || !art || !win.requestAnimationFrame) return;

  let frame = 0;
  function update() {
    frame = 0;
    if (!preference.matches) return;
    const root = doc.scrollingElement;
    const atEnd = root && win.scrollY >= root.scrollHeight - win.innerHeight - 2;
    const progress = sections.map(section => sectionProgress(section.getBoundingClientRect().top, win.innerHeight, atEnd));
    const offset = parallaxOffset(win.scrollY, hero.offsetHeight);
    sections.forEach((section, index) => {
      const amount = progress[index];
      section.style.setProperty('--section-opacity', String(0.55 + 0.45 * amount));
      section.style.setProperty('--section-shift', (1 - amount) * 28 + 'px');
    });
    art.style.setProperty('--art-shift', offset + 'px');
  }
  function schedule() {
    if (preference.matches && !frame) frame = win.requestAnimationFrame(update);
  }
  function refreshPreference() {
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
    if (preference.matches) {
      update();
      doc.documentElement.classList.add('motion-enabled');
    } else {
      doc.documentElement.classList.remove('motion-enabled');
      sections.forEach(section => {
        section.style.removeProperty('--section-opacity');
        section.style.removeProperty('--section-shift');
      });
      art.style.removeProperty('--art-shift');
    }
  }
  win.addEventListener('scroll', schedule, { passive: true });
  win.addEventListener('resize', schedule, { passive: true });
  preference.addEventListener('change', refreshPreference);
  refreshPreference();
}

if (typeof window !== 'undefined') enableParallax(window);
