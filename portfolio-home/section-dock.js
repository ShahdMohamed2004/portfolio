(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main > section')];
  if (sections.length < 2) return;

  const copy = [
    ['01', 'Teaching with intention', 'Learning by design'],
    ['02', 'Clear ideas, human impact', 'Visual stories for learning'],
    ['03', 'From research to practice', 'Curiosity becomes craft'],
    ['04', 'Language, made visible', 'Small details, real progress'],
    ['05', 'Designing the next lesson', 'Teaching to see, learning to be']
  ];

  const makeItem = ([number, first, second]) => `
    <span class="section-marquee-item"><strong>${number}</strong><span>${first}</span><i aria-hidden="true"></i><span>${second}</span></span>`;

  sections.slice(0, -1).forEach((section, index) => {
    const marquee = document.createElement('div');
    const words = copy[index % copy.length];
    marquee.className = 'section-marquee';
    marquee.setAttribute('aria-hidden', 'true');
    const group = `${makeItem(words)}${makeItem(words)}${makeItem(words)}`;
    marquee.innerHTML = `<div class="section-marquee-track"><div class="section-marquee-group">${group}</div><div class="section-marquee-group">${group}</div></div>`;
    section.insertAdjacentElement('afterend', marquee);
  });
})();
