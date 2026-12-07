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

  // Keep one copy per group: two groups are enough for a seamless loop
  // without multiplying the same message inside a single marquee.
  const group = phraseRun;
  const markup = `<div class="section-marquee-track"><div class="section-marquee-group">${group}</div><div class="section-marquee-group">${group}</div></div>`;

  // The marquee is a separator between every section, not only after the hero.
  // This keeps the long portfolio readable as distinct chapters on every route.
  sections.slice(0, -1).forEach(section => {
    const marquee = document.createElement('div');
    marquee.className = 'section-marquee';
    marquee.dataset.between = `${section.id || 'section'}-next`;
    marquee.setAttribute('aria-hidden', 'true');
    marquee.innerHTML = markup;
    section.insertAdjacentElement('afterend', marquee);
  });
})();
