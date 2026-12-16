(() => {
  const panel = document.querySelector('#saved');
  const heading = document.querySelector('main h1');
  const article = location.pathname.startsWith('/begriff/') && heading;
  if (!panel && !article) return;
  const key = 'lexikon-merkliste';
  function readList() {
    return JSON.parse(localStorage.getItem(key) || '{}');
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'remember';
  const details = document.createElement('details');
  details.className = 'saved-list';
  if (article) (heading.closest('.term-head') || heading).after(button, details);
  else panel.append(details);
  function refresh() {
    try {
      const items = readList();
      const saved = !!items[location.pathname];
      button.textContent = saved ? '✓ Gemerkt' : 'Begriff merken';
      button.setAttribute('aria-pressed', String(saved));
      const summary = document.createElement('summary');
      summary.textContent = 'Meine Merkliste (' + Object.keys(items).length + ')';
      details.replaceChildren(summary);
      for (const [url, title] of Object.entries(items)) {
        if (!url.startsWith('/begriff/')) continue;
        const link = document.createElement('a');
        link.href = url;
        link.textContent = title;
        details.append(link);
      }
      const note = document.createElement('p');
      note.textContent = 'Du kannst Begriffe direkt im Artikel merken. Die Liste liegt in diesem Browser.';
      details.append(note);
    } catch {
      button.disabled = true;
      button.textContent = 'Speichern ist in diesem Browser gesperrt.';
      details.hidden = true;
    }
  }
  button.onclick = () => {
    try {
      const items = readList();
      if (items[location.pathname]) delete items[location.pathname];
      else items[location.pathname] = heading.textContent.trim();
      localStorage.setItem(key, JSON.stringify(items));
      refresh();
    } catch { button.textContent = 'Speichern fehlgeschlagen'; }
  };
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  refresh();
})();
