(() => {
  'use strict';
  const init = () => {
    const header = document.getElementById('siteHeader');
    if (header && !header.querySelector('.v3-perimeter')) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('class', 'v3-perimeter');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      const halo = document.createElementNS(ns, 'rect');
      const core = document.createElementNS(ns, 'rect');
      halo.setAttribute('class', 'v3-orbit-halo');
      core.setAttribute('class', 'v3-orbit-core');
      [halo, core].forEach(el => { el.setAttribute('pathLength', '1000'); svg.append(el); });
      header.append(svg);
      const resize = () => {
        const w = header.clientWidth, h = header.clientHeight;
        if (w <= 3 || h <= 3) return;
        const inset = 1.5, r = Math.max(0, (h - 2 * inset) / 2);
        const length = 2 * Math.max(0, w - h) + 2 * Math.PI * r;
        const segment = Math.min(180, Math.max(62, w * .18));
        const units = Math.max(18, Math.min(120, segment / length * 1000));
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        [halo, core].forEach((el, i) => {
          for (const [key, value] of Object.entries({ x: inset, y: inset, width: w - 2 * inset, height: h - 2 * inset, rx: r })) el.setAttribute(key, String(value));
          const dash = i === 0 ? units * 1.12 : units;
          el.setAttribute('stroke-dasharray', `${dash} ${1000 - dash}`);
        });
      };
      resize();
      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(header);
      else window.addEventListener('resize', resize, { passive: true });
    }

    // Preserve the original button and every attached click/state handler.
    const oldIcon = document.getElementById('hamburgerBtn')?.querySelector('svg');
    if (oldIcon && !oldIcon.querySelector('.menu-line')) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.75', 'stroke-linecap': 'round', 'aria-hidden': 'true' })) svg.setAttribute(key, value);
      [['top', 'M4.5 6.5h15'], ['mid', 'M4.5 12h15'], ['bottom', 'M4.5 17.5h15']].forEach(([name, d]) => {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('class', `menu-line menu-line-${name}`);
        path.setAttribute('d', d);
        svg.append(path);
      });
      oldIcon.replaceWith(svg);
    }
    const pause = () => document.documentElement.classList.toggle('nav-effects-hidden', document.hidden);
    document.addEventListener('visibilitychange', pause);
    pause();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
