(() => {
  const pull = document.getElementById('daylightPull');
  if (!pull) return;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;

  function syncPull(theme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark') {
    const light = theme === 'light';
    pull.setAttribute('aria-label', light ? 'Pull to switch to dark mode' : 'Pull to switch to light mode');
    pull.setAttribute('title', light ? 'Pull to switch to dark mode' : 'Pull to switch to light mode');
    pull.setAttribute('aria-pressed', String(light));
    pull.classList.toggle('is-light', light);
  }

  function finish() {
    pull.classList.remove('is-pulling');
    busy = false;
  }

  function pullTheme() {
    if (busy) return;
    busy = true;
    pull.classList.add('is-pulling');
    const wait = reducedMotion.matches ? 0 : 220;
    window.setTimeout(() => {
      if (typeof window.togglePortfolioTheme === 'function') window.togglePortfolioTheme();
      else root.setAttribute('data-theme', root.getAttribute('data-theme') === 'light' ? '' : 'light');
      syncPull();
      window.setTimeout(finish, reducedMotion.matches ? 0 : 420);
    }, wait);
  }

  pull.addEventListener('click', pullTheme);
  pull.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pullTheme();
    }
  });

  new MutationObserver(() => syncPull()).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  syncPull();
})();
