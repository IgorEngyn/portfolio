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
      card.hidden = niche === 'ai-search'
        ? card.dataset.portfolioAiSearch !== 'true'
        : niche !== 'all' && card.dataset.portfolioNiche !== niche;
    }
    for (const [section, items] of sections) {
      section.hidden = items.length > 0 && items.every(card => card.hidden);
    }
    label.textContent = selector.selectedOptions[0].textContent;
  }

  const parameter = 'niche';
  const options = new Set([...selector.options].map(option => option.value));

  function readLocation() {
    const niche = new URL(location.href).searchParams.get(parameter);
    selector.value = options.has(niche) ? niche : 'all';
    applyFilter();
  }

  selector.addEventListener('change', () => {
    const url = new URL(location.href);
    if (selector.value === 'all') url.searchParams.delete(parameter);
    else url.searchParams.set(parameter, selector.value);
    if (url.href !== location.href) history.pushState(null, '', url.href);
    applyFilter();
  });
  window.addEventListener('popstate', readLocation);
  window.addEventListener('pageshow', readLocation);
  readLocation();
  filter.hidden = false;
})();
