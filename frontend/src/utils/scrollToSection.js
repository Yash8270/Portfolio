export function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const distance = Math.abs(section.getBoundingClientRect().top);
  window.history.replaceState(window.history.state, '', `#${sectionId}`);
  section.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });

  window.setTimeout(() => {
    section.classList.remove('section-replay');
    void section.offsetWidth;
    section.classList.add('section-replay');
    if (sectionId === 'about') {
      window.requestAnimationFrame(() => window.dispatchEvent(new Event('portfolio:about-activate')));
    }
  }, prefersReducedMotion ? 0 : Math.min(1200, Math.max(260, distance / 3)));
}
