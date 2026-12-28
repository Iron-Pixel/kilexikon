(() => {
  const form = document.getElementById('act-form');
  const q = document.getElementById('act-q');
  const group = document.getElementById('act-group');
  const star = document.getElementById('act-star');
  const count = document.getElementById('act-count');
  const clean = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');
  const sections = [...document.querySelectorAll('.act-group')];
  const cards = [...document.querySelectorAll('.act-card')].map(el => ({
    el, text: clean(el.textContent + ' ' + el.dataset.suche), key: el.closest('.act-group').id,
    example: !!el.querySelector('.act-example')
  }));
  function filter() {
    const words = q.value.trim().split(/\s+/).map(clean);
    let n = 0;
    for (const c of cards) {
      c.el.hidden = (group.value !== '' && group.value !== c.key) ||
        (star.checked && !c.example) || !words.every(w => c.text.includes(w));
      if (!c.el.hidden) n++;
    }
    for (const el of sections) el.hidden = !el.querySelector('.act-card:not([hidden])');
    count.textContent = !n ? 'Kein Treffer. Versuchen Sie einen anderen Begriff oder setzen Sie die Filter zurück.' :
      n === 1 ? '1 Begriff' : n + ' Begriffe';
  }
  form.addEventListener('input', filter);
  form.addEventListener('submit', event => { event.preventDefault(); filter(); });
  form.addEventListener('reset', () => queueMicrotask(filter));
  document.getElementById('act-omni').addEventListener('click', () => { form.reset(); filter(); });
  function reveal() {
    const el = document.getElementById(location.hash.slice(1));
    if (el?.classList.contains('act-card') && el.hidden) { form.reset(); filter(); el.scrollIntoView(); }
  }
  window.addEventListener('hashchange', reveal);
  form.hidden = false;
  filter();
  reveal();
})();
