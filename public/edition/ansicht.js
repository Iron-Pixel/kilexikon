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
    if (!button) return;
    const display = document.createElement('div');
    display.className = 'lex-display';
    const clock = document.createElement('time');
    clock.className = 'lex-clock';
    clock.title = 'Ortszeit auf deinem Gerät';
    button.before(display);
    const face = document.createElementNS('http://www.w3.org/2000/svg','svg');
    face.setAttribute('class','lex-dial');
    face.setAttribute('viewBox','0 0 120 120');
    face.setAttribute('aria-hidden','true');
    face.setAttribute('focusable','false');
    face.innerHTML = `
      <circle cx="60" cy="60" r="57" fill="#101e36" stroke="#f4d293" stroke-width="3"/>
      <circle cx="60" cy="60" r="52" fill="none" stroke="#d3a85e" stroke-width="4" pathLength="60" stroke-dasharray=".22 .78"/>
      <circle cx="60" cy="60" r="48" fill="none" stroke="#e1bd7c" stroke-width="1"/>
      <g fill="#ffe2a9" text-anchor="middle" font-family="Georgia,serif" font-size="19" font-weight="bold">
        <text x="60" y="30">XII</text><text x="95" y="66">III</text>
        <text x="60" y="102">VI</text><text x="25" y="66">IX</text>
      </g>
      <g fill="#f3ce88">${[1,2,4,5,7,8,10,11].map(h=>'<path d="M60 15l3 5-3 5-3-5Z" transform="rotate('+30*h+' 60 60)"/>').join('')}</g>
      <path class="lex-hour" d="M60 66L56 52L60 35L64 52Z" fill="#ffd281" stroke="#091426"/>
      <path class="lex-minute" d="M60 68V24" stroke="#fff4d8" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="60" cy="60" r="5" fill="#f3ce88" stroke="#101e36" stroke-width="2"/>`;
    const hourHand=face.querySelector('.lex-hour');
    const minuteHand=face.querySelector('.lex-minute');
    display.append(face,clock,button);
    const format = new Intl.DateTimeFormat('de-AT',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    let timer;
    function tick(){
      clearTimeout(timer);
      if (document.hidden) return;
      const now = new Date();
      const minutes=now.getMinutes();
      hourHand.setAttribute('transform','rotate('+((now.getHours()%12)*30+minutes/2)+' 60 60)');
      minuteHand.setAttribute('transform','rotate('+(minutes*6)+' 60 60)');
      clock.dateTime = now.toISOString();
      clock.textContent = format.format(now);
      timer = setTimeout(tick,60000 - now.getTime() % 60000 + 30);
    }
    document.addEventListener('visibilitychange',tick);
    window.addEventListener('pageshow',tick);
    window.addEventListener('pagehide',()=>clearTimeout(timer));
    tick();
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