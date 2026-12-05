(() => {
  'use strict';
  const dock = document.querySelector('.section-dock');
  if (!dock) return;
  const links = [...dock.querySelectorAll('[data-dock-section]')];
  const glider = document.createElement('span');
  glider.className = 'section-dock-glider';
  glider.setAttribute('aria-hidden', 'true');
  dock.appendChild(glider);
  const sections = links.map(link => document.getElementById(link.dataset.dockSection)).filter(Boolean);
  const setActive = id => {
    links.forEach(link => {
      const active = link.dataset.dockSection === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const active = links.find(link => link.dataset.dockSection === id);
    if (active) {
      const dockRect = dock.getBoundingClientRect();
      const rect = active.getBoundingClientRect();
      glider.style.width = `${rect.width}px`;
      glider.style.transform = `translateX(${rect.left - dockRect.left}px)`;
    }
  };
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActive(visible.target.id);
  }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, .25, .6, 1] });
  sections.forEach(section => observer.observe(section));
  window.addEventListener('resize', () => {
    const active = links.find(link => link.classList.contains('is-active'));
    if (active) setActive(active.dataset.dockSection);
  }, { passive: true });
  setActive('home');
})();
