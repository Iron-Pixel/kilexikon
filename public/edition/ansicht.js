(() => {
  const root = document.documentElement;
  const key = 'ki-lexikon-david-mirga-c';
  const file = location.protocol === 'file:';
  let dark = new URLSearchParams(location.search).get('ansicht') === 'dunkel';
  if (!file) {
    try { dark = localStorage.getItem(key) === 'dunkel'; } catch {}
  }
  root.classList.toggle('dm-dark', dark);
  document.addEventListener('DOMContentLoaded', () => {

// Keep long reading panels easy to close from the bottom.
if (document.body) for (const panel of document.querySelectorAll('body.kurs details, body:has(.reading) details, body:has(.controls) details, details.alpha')) {
    if (panel.matches('.rank') || panel.closest('#workspace') || panel.querySelector(':scope > .zu')) continue;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'secondary zu';
    close.textContent = '▲ Zuklappen';
    close.onclick = () => { panel.open = false; panel.querySelector('summary')?.focus(); };
    panel.append(close);
  }
    const button = document.querySelector('#dm-theme');
    const sync = () => {
      root.classList.toggle('dm-dark', dark);
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Zur hellen Ansicht' : 'Zur dunklen Ansicht';
      button.querySelector('span').textContent = dark ? '☀' : '☾';
      if (file) document.querySelectorAll('form[method="get"], form.search, form[role="search"]').forEach(form => {
        let field = form.querySelector('input[name="ansicht"]');
        if (!field) {
          field = document.createElement('input');
          field.type = 'hidden';
          field.name = 'ansicht';
          field.value = 'dunkel';
          form.append(field);
        }
        field.disabled = !dark;
      });
    };
    button.hidden = false;
    button.addEventListener('click', () => {
      dark = !dark;
      if (!file) {
        try { localStorage.setItem(key, dark ? 'dunkel' : 'hell'); } catch {}
      } else {
        const url = new URL(location.href);
        if (dark) url.searchParams.set('ansicht','dunkel');
        else url.searchParams.delete('ansicht');
        try { history.replaceState(history.state,'',url); } catch {}
      }
      sync();
    });
    sync();
    if (file) {
      function passTheme(e) {
        const link = e.target.closest('a[href]');
        if (!link || link.getAttribute('href').startsWith('#')) return;
        const url = new URL(link.href);
        if (url.protocol !== 'file:' || !url.pathname.endsWith('.html')) return;
        if (dark) url.searchParams.set('ansicht','dunkel');
        else url.searchParams.delete('ansicht');
        link.href = url.href;
      }
      ['click','auxclick','contextmenu'].forEach(event => document.addEventListener(event,passTheme,true));
    }
  });
})();