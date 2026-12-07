(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main > section')];
  if (sections.length < 2) return;

  const phrases = [
    'TEACHING THAT INSPIRES',
    'LEARNING BY DESIGN',
    'LANGUAGE AS A TOOL FOR EXPRESSION',
    'ASSESSMENT WITH PURPOSE',
    'CREATIVITY MEETS PEDAGOGY',
    'FROM IDEAS TO LEARNING EXPERIENCES',
    'INSTRUCTIONAL DESIGN',
    'EDUCATION THROUGH INNOVATION'
  ];

  const phraseRun = phrases
    .map(phrase => `<span class="section-marquee-item"><span>${phrase}</span><strong>✦</strong></span>`)
    .join('');

  // Keep one copy per group: two groups are enough for a seamless desktop loop
  // without multiplying the same message across the page.
  const group = phraseRun;
  const markup = `<div class="section-marquee-track"><div class="section-marquee-group">${group}</div><div class="section-marquee-group">${group}</div></div>`;

  // Use the marquee once, directly after the hero, as a transition into the work.
  const hero = document.getElementById('home') || sections[0];
  if (!hero || document.querySelector('.section-marquee')) return;
  const marquee = document.createElement('div');
  marquee.className = 'section-marquee';
  marquee.setAttribute('aria-hidden', 'true');
  marquee.innerHTML = markup;
  hero.insertAdjacentElement('afterend', marquee);
})();
