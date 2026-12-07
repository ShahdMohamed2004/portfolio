/* Hero-edge pull cord: spring physics, touch/keyboard access, pointer sway, and optional device-motion response. */
(() => {
  'use strict';

  const cord = document.getElementById('themeCord');
  const hero = document.getElementById('home');
  if (!cord || !hero) return;

  const root = document.documentElement;
  const bulb = cord.querySelector('.theme-cord__bulb');
  const badgeHost = hero.querySelector('.shahd-badge-mount');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const setCordPose = (y, angle) => {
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
  let placementFrame = 0;
  let motionState = 'idle';
  let lastMotion = null;
  let lastMotionAt = 0;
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

  function placeCord() {
    placementFrame = 0;
    const heroRect = hero.getBoundingClientRect();
    if (!heroRect.width || !heroRect.height) return;

    const style = getComputedStyle(cord);
    const bulbStyle = getComputedStyle(bulb);
    const bulbTop = parseFloat(bulbStyle.top) || 0;
    const cordHeight = parseFloat(style.height) || 200;
    const safeInset = parseFloat(style.getPropertyValue('--cord-safe-right')) || 0;
    const safeRight = Math.max(24, window.innerWidth - Math.max(16, safeInset + 12));
    const isMobile = window.innerWidth <= 767;
    const edgeInset = isMobile ? 18 : 26;
    const centerX = clamp(Math.min(heroRect.right - edgeInset, safeRight - edgeInset), 24, safeRight);
    cord.style.setProperty('--cord-x', `${(centerX - heroRect.left).toFixed(1)}px`);

    // The hero begins at the viewport top while the header is fixed above it.
    // Anchor the mount from the header's actual bottom edge so it never starts
    // behind or visually attaches to the navbar at any viewport size.
    const header = document.getElementById('siteHeader');
    const headerBottom = header ? header.getBoundingClientRect().bottom : 72;
    const headerGap = isMobile ? 8 : 16;
    const upperLaneTop = Math.max(heroRect.top + (isMobile ? 76 : 92), headerBottom + headerGap);
    const top = clamp(upperLaneTop - heroRect.top, isMobile ? 72 : 84, Math.max(isMobile ? 72 : 84, heroRect.height - cordHeight));
    cord.style.setProperty('--cord-top', `${top.toFixed(1)}px`);
  }

  function schedulePlacement() {
    if (placementFrame) return;
    placementFrame = window.requestAnimationFrame(placeCord);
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
        oscillator.connect(partial);
        partial.connect(master);
        oscillator.start(start + index * 0.05);
        oscillator.stop(start + 0.34);
      });
      window.setTimeout(() => context.close().catch(() => {}), 450);
    } catch (_) {
      // The cord still works when audio is blocked or unavailable.
    }
  }

  function switchTheme() {
    const nextIsLight = root.dataset.theme !== 'light';
    if (typeof window.togglePortfolioTheme === 'function') window.togglePortfolioTheme();
    if (!nextIsLight) playDarkChime();
    updateLabel();
  }

  function animateSpring(now) {
    animationFrame = 0;
    const dt = Math.min(0.032, Math.max(0.001, (now - (lastFrame || now)) / 1000));
    lastFrame = now;

    if (reduceMotion.matches) {
      currentY = 0;
      velocityY = 0;
      angle = 0;
      angularVelocity = 0;
    } else {
      // Semi-implicit Euler integration gives the longer cord a soft, weighted rebound.
      velocityY += (-43 * currentY - 10.5 * velocityY) * dt;
      currentY = clamp(currentY + velocityY * dt, 0, 62);
      angularVelocity += (-29 * angle - 7.5 * angularVelocity + currentY * 0.07) * dt;
      angle += angularVelocity * dt;
      if (currentY === 0 && velocityY < 0) velocityY = 0;
      if (Math.abs(currentY) < 0.14 && Math.abs(velocityY) < 0.9) {
        currentY = 0;
        velocityY = 0;
      }
      if (Math.abs(angle) < 0.08 && Math.abs(angularVelocity) < 0.8) {
        angle = 0;
        angularVelocity = 0;
      }
    }

    setCordPose(currentY, angle);
    if (currentY || velocityY || angle || angularVelocity) {
      animationFrame = window.requestAnimationFrame(animateSpring);
    }
  }

  function releaseSpring(initialAngle = 0) {
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    angle = initialAngle;
    angularVelocity = initialAngle * 1.8;
    velocityY = currentY ? -Math.max(0.8, Math.abs(velocityY) * 0.22) : 0;
    lastFrame = 0;
    if (reduceMotion.matches) {
      currentY = 0;
      angle = 0;
      angularVelocity = 0;
      velocityY = 0;
      setCordPose(0, 0);
      return;
    }
    animationFrame = window.requestAnimationFrame(animateSpring);
  }

  function flashOnShake() {
    cord.classList.add('is-shaken');
    window.clearTimeout(shakeTimer);
    shakeTimer = window.setTimeout(() => cord.classList.remove('is-shaken'), 420);
  }

  function onDeviceMotion(event) {
    if (pointer || reduceMotion.matches) return;
    const directAcceleration = event.acceleration;
    const acceleration = directAcceleration && Number.isFinite(directAcceleration.x) && Number.isFinite(directAcceleration.y)
      ? directAcceleration : event.accelerationIncludingGravity;
    if (!acceleration || !Number.isFinite(acceleration.x) || !Number.isFinite(acceleration.y)) return;
    const now = performance.now();
    if (now - lastMotionAt < 28) return;
    lastMotionAt = now;
    const sample = { x: acceleration.x, y: acceleration.y };
    if (lastMotion) {
      const dx = sample.x - lastMotion.x;
      const dy = sample.y - lastMotion.y;
      if (Math.hypot(dx, dy) > 1.35) {
        angularVelocity = clamp(angularVelocity + dx * 0.65, -20, 20);
        velocityY = clamp(velocityY + Math.min(8, Math.abs(dy) * 0.38), -18, 18);
        flashOnShake();
        if (!animationFrame) {
          lastFrame = 0;
          animationFrame = window.requestAnimationFrame(animateSpring);
        }
      }
    }
    lastMotion = sample;
  }

  async function enableDeviceMotion() {
    const MotionEvent = window.DeviceMotionEvent;
    if (!MotionEvent || motionState !== 'idle' || reduceMotion.matches) return;
    motionState = 'pending';
    try {
      if (typeof MotionEvent.requestPermission === 'function') {
        const result = await MotionEvent.requestPermission();
        if (result !== 'granted') { motionState = 'denied'; return; }
      }
      window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
      motionState = 'granted';
    } catch (_) {
      motionState = 'denied';
    }
  }

  cord.addEventListener('pointerdown', event => {
    if ((event.button !== undefined && event.button !== 0) || event.isPrimary === false) return;
    enableDeviceMotion();
    pointer = { id: event.pointerId, startX: event.clientX, startY: event.clientY, lastY: event.clientY, lastTime: performance.now(), speedY: 0 };
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    velocityY = 0;
    cord.classList.add('is-pulling');
    cord.classList.remove('is-hovered');
    try { cord.setPointerCapture(event.pointerId); } catch (_) { /* Embedded browsers may not support pointer capture. */ }
  });

  cord.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const now = performance.now();
    const elapsed = Math.max(8, now - pointer.lastTime);
    pointer.speedY = clamp((event.clientY - pointer.lastY) / elapsed, -1.8, 1.8);
    pointer.lastY = event.clientY;
    pointer.lastTime = now;
    currentY = clamp(event.clientY - pointer.startY, 0, 62);
    angle = clamp((pointer.startX - event.clientX) * 0.13, -14, 14);
    setCordPose(currentY, angle);
    if (currentY > 2) event.preventDefault();
  });

  function finishPull(event, cancelled = false) {
    if (!pointer || (event && event.pointerId !== pointer.id)) return;
    const pullY = currentY;
    const pullAngle = angle;
    const didPull = !cancelled && pullY >= 34;
    pointer = null;
    cord.classList.remove('is-pulling');
    if (didPull) {
      ignoreNextClick = true;
      window.setTimeout(() => { ignoreNextClick = false; }, 500);
      switchTheme();
      releaseSpring(clamp(pullAngle + (Math.random() - 0.5) * 3, -15, 15));
    } else {
      releaseSpring(pullAngle * 0.5);
    }
  }

  cord.addEventListener('pointerup', event => finishPull(event));
  cord.addEventListener('pointercancel', event => finishPull(event, true));
  cord.addEventListener('lostpointercapture', event => finishPull(event, true));
  cord.addEventListener('click', event => {
    if (ignoreNextClick) {
      event.preventDefault();
      event.stopPropagation();
      ignoreNextClick = false;
      return;
    }
    // Keyboard and assistive-technology activation remain available without dragging.
    switchTheme();
    currentY = 28;
    releaseSpring(4.5);
  });

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || pointer || reduceMotion.matches) return;
    const bulbRect = bulb.getBoundingClientRect();
    const centerX = bulbRect.left + bulbRect.width / 2;
    const centerY = bulbRect.top + bulbRect.height / 2;
    const dx = event.clientX - centerX;
    const dy = event.clientY - centerY;
    if (Math.hypot(dx, dy) < 175) {
      cord.classList.add('is-hovered');
      angle = clamp(angle * 0.55 - dx * 0.025 + (event.movementX || 0) * 0.08, -8, 8);
      angularVelocity = clamp(angularVelocity + (event.movementX || 0) * 0.025, -10, 10);
      setCordPose(currentY, angle);
    } else if (cord.classList.contains('is-hovered')) {
      cord.classList.remove('is-hovered');
      releaseSpring(angle * 0.55);
    }
  });
  hero.addEventListener('pointerleave', () => {
    if (cord.classList.contains('is-hovered')) {
      cord.classList.remove('is-hovered');
      releaseSpring(angle * 0.5);
    }
  });

  new MutationObserver(updateLabel).observe(root, { attributes: true, attributeFilter: ['data-theme', 'lang'] });
  window.addEventListener('resize', schedulePlacement, { passive: true });
  window.addEventListener('orientationchange', schedulePlacement, { passive: true });
  window.addEventListener('load', schedulePlacement, { once: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedulePlacement);
    observer.observe(hero);
    if (badgeHost) observer.observe(badgeHost);
  }
  updateLabel();
  setCordPose(0, 0);
  schedulePlacement();
})();
