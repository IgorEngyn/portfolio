(() => {
  const selector = document.querySelector('.portfolio-niche select');
  if (!selector) return;
  const filter = selector.closest('.portfolio-niche');
  const label = filter.querySelector('.portfolio-niche__label');
  const cards = [...document.querySelectorAll('.portfolio [data-portfolio-niche]')];
  const sections = [...document.querySelectorAll('.portfolio .case-collection')]
    .map(section => [section, [...section.querySelectorAll('[data-portfolio-niche]')]]);

  function applyFilter() {
    const niche = selector.value;
    for (const card of cards) {
      card.hidden = niche !== 'all' && card.dataset.portfolioNiche !== niche;
    }
    for (const [section, items] of sections) {
      section.hidden = items.length > 0 && items.every(card => card.hidden);
    }
    label.textContent = selector.selectedOptions[0].textContent;
  }

  selector.addEventListener('change', applyFilter);
  window.addEventListener('pageshow', applyFilter);
  applyFilter();
  filter.hidden = false;
})();
