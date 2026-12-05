(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main > section')];
  if (sections.length < 2) return;

  const item = `
    <span class="section-marquee-item">
      <strong>✳</strong>
      <span>FROM RESEARCH TO PRACTICE</span>
      <i aria-hidden="true"></i>
      <span>CURIOSITY BECOMES CRAFT</span>
    </span>`;

  // One group is deliberately much wider than any supported viewport.
  // The second group is byte-for-byte identical, so -50% is exactly one group.
  const group = `${item.repeat(12)}`;
  const markup = `<div class="section-marquee-track"><div class="section-marquee-group">${group}</div><div class="section-marquee-group">${group}</div></div>`;

  sections.slice(0, -1).forEach(section => {
    const marquee = document.createElement('div');
    marquee.className = 'section-marquee';
    marquee.setAttribute('aria-hidden', 'true');
    marquee.innerHTML = markup;
    section.insertAdjacentElement('afterend', marquee);
  });
})();
