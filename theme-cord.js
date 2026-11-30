/* Header curtain theme control: pull, click, keyboard and motion-aware feedback. */
(() => {
  'use strict';

  const cord = document.getElementById('themeCord');
  const header = document.getElementById('siteHeader');
  const curtain = document.getElementById('themeCurtain');
  if (!cord || !header) return;

  const root = document.documentElement;
  const bulb = cord.querySelector('.theme-cord__bulb');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const setPose = (y, angle) => {
    cord.style.setProperty('--cord-y', `${Math.max(0, y).toFixed(2)}px`);
    cord.style.setProperty('--cord-angle', `${angle.toFixed(2)}deg`);
  };

  let pointer = null;
  let currentY = 0;
  let velocityY = 0;
  let angle = 0;
  let angularVelocity = 0;
  let lastFrame = 0;
  let animationFrame = 0;
  let ignoreNextClick = false;
  let shakeTimer = 0;

  function updateLabel() {
    const isLight = root.dataset.theme === 'light';
    const isArabic = root.lang.toLowerCase().startsWith('ar');
    const label = isArabic
      ? (isLight ? 'اسحبي الحبل للتبديل إلى الوضع الداكن' : 'اسحبي الحبل للتبديل إلى الوضع الفاتح')
      : (isLight ? 'Pull the cord to switch to dark mode' : 'Pull the cord to switch to light mode');
    cord.setAttribute('aria-label', label);
    cord.setAttribute('title', label);
    cord.setAttribute('aria-pressed', String(isLight));
  }

  function playCurtain() {
    if (!curtain || reduceMotion.matches) return;
    curtain.classList.remove('is-closing');
    void curtain.offsetWidth;
    curtain.classList.add('is-closing');
    window.setTimeout(() => curtain.classList.remove('is-closing'), 900);
  }

  function playDarkChime() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const start = context.currentTime;
      const master = context.createGain();
      master.gain.setValueAtTime(0.0001, start);
      master.gain.exponentialRampToValueAtTime(0.022, start + 0.014);
      master.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      master.connect(context.destination);
      [740, 988].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const partial = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, start + index * 0.05);
        partial.gain.setValueAtTime(index === 0 ? 0.72 : 0.34, start);
        oscillator.connect(partial); partial.connect(master);
        oscillator.start(start + index * 0.05); oscillator.stop(start + 0.34);
      });
      window.setTimeout(() => context.close().catch(() => {}), 450);
    } catch (_) { /* The visual interaction still works when audio is blocked. */ }
  }

  function switchTheme() {
    const nextIsLight = root.dataset.theme !== 'light';
    if (typeof window.togglePortfolioTheme === 'function') window.togglePortfolioTheme();
    if (!nextIsLight) playDarkChime();
    header.classList.add('theme-changing');
    window.setTimeout(() => header.classList.remove('theme-changing'), 900);
    playCurtain();
    updateLabel();
  }

  function animateSpring(now) {
    animationFrame = 0;
    const dt = Math.min(0.032, Math.max(0.001, (now - (lastFrame || now)) / 1000));
    lastFrame = now;
    if (reduceMotion.matches) {
      currentY = 0; velocityY = 0; angle = 0; angularVelocity = 0;
    } else {
      velocityY += (-43 * currentY - 10.5 * velocityY) * dt;
      currentY = clamp(currentY + velocityY * dt, 0, 62);
      angularVelocity += (-29 * angle - 7.5 * angularVelocity + currentY * 0.07) * dt;
      angle += angularVelocity * dt;
      if (currentY === 0 && velocityY < 0) velocityY = 0;
      if (Math.abs(currentY) < 0.14 && Math.abs(velocityY) < 0.9) { currentY = 0; velocityY = 0; }
      if (Math.abs(angle) < 0.08 && Math.abs(angularVelocity) < 0.8) { angle = 0; angularVelocity = 0; }
    }
    setPose(currentY, angle);
    if (currentY || velocityY || angle || angularVelocity) animationFrame = window.requestAnimationFrame(animateSpring);
  }

  function releaseSpring(initialAngle = 0) {
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    angle = initialAngle;
    angularVelocity = initialAngle * 1.8;
    velocityY = currentY ? -Math.max(0.8, Math.abs(velocityY) * 0.22) : 0;
    lastFrame = 0;
    if (reduceMotion.matches) { currentY = 0; angle = 0; angularVelocity = 0; velocityY = 0; setPose(0, 0); return; }
    animationFrame = window.requestAnimationFrame(animateSpring);
  }

  function finishPull(event, cancelled = false) {
    if (!pointer || (event && event.pointerId !== pointer.id)) return;
    const pullY = currentY;
    const pullAngle = angle;
    pointer = null;
    cord.classList.remove('is-pulling');
    if (!cancelled && pullY >= 34) {
      ignoreNextClick = true;
      window.setTimeout(() => { ignoreNextClick = false; }, 500);
      switchTheme();
      releaseSpring(clamp(pullAngle + (Math.random() - 0.5) * 3, -15, 15));
    } else releaseSpring(pullAngle * 0.5);
  }

  cord.addEventListener('pointerdown', event => {
    if ((event.button !== undefined && event.button !== 0) || event.isPrimary === false) return;
    pointer = { id: event.pointerId, startX: event.clientX, startY: event.clientY, lastY: event.clientY, lastTime: performance.now() };
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0; velocityY = 0; cord.classList.add('is-pulling');
    try { cord.setPointerCapture(event.pointerId); } catch (_) {}
  });
  cord.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    currentY = clamp(event.clientY - pointer.startY, 0, 62);
    angle = clamp((pointer.startX - event.clientX) * 0.13, -14, 14);
    setPose(currentY, angle);
    if (currentY > 2) event.preventDefault();
  });
  cord.addEventListener('pointerup', event => finishPull(event));
  cord.addEventListener('pointercancel', event => finishPull(event, true));
  cord.addEventListener('lostpointercapture', event => finishPull(event, true));
  cord.addEventListener('click', event => {
    if (ignoreNextClick) { event.preventDefault(); event.stopPropagation(); ignoreNextClick = false; return; }
    switchTheme(); currentY = 28; releaseSpring(4.5);
  });

  header.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || pointer || reduceMotion.matches || !bulb) return;
    const rect = bulb.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    if (Math.abs(dx) < 90) {
      cord.classList.add('is-hovered');
      angle = clamp(angle * 0.55 - dx * 0.025 + (event.movementX || 0) * 0.08, -8, 8);
      setPose(currentY, angle);
    } else if (cord.classList.contains('is-hovered')) { cord.classList.remove('is-hovered'); releaseSpring(angle * 0.55); }
  });
  header.addEventListener('pointerleave', () => {
    if (cord.classList.contains('is-hovered')) { cord.classList.remove('is-hovered'); releaseSpring(angle * 0.5); }
  });

  new MutationObserver(updateLabel).observe(root, { attributes: true, attributeFilter: ['data-theme', 'lang'] });
  updateLabel();
  setPose(0, 0);
})();
