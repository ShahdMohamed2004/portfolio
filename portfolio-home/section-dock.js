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

  // Each group is intentionally wider than the viewport. The second group is
  // identical, so translating the two-group track by exactly -50% is seamless.
  const group = `${phraseRun}${phraseRun}`;
  const markup = `<div class="section-marquee-track"><div class="section-marquee-group">${group}</div><div class="section-marquee-group">${group}</div></div>`;

  sections.slice(0, -1).forEach(section => {
    const marquee = document.createElement('div');
    marquee.className = 'section-marquee';
    marquee.setAttribute('aria-hidden', 'true');
    marquee.innerHTML = markup;
    section.insertAdjacentElement('afterend', marquee);
  });
})();
