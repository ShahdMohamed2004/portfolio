(() => {
  'use strict';
  const dock = document.querySelector('.section-dock');
  if (!dock) return;
  const links = [...dock.querySelectorAll('[data-dock-section]')];
  const sections = links.map(link => document.getElementById(link.dataset.dockSection)).filter(Boolean);
  const setActive = id => links.forEach(link => {
    const active = link.dataset.dockSection === id;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActive(visible.target.id);
  }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, .25, .6, 1] });
  sections.forEach(section => observer.observe(section));
  setActive('home');
})();
