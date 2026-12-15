(() => {
  const root = document.documentElement;
  const key = 'kilexikon-layout';
  function saved() {
    try { return localStorage.getItem(key) === 'klassisch'; }
    catch { return root.classList.contains('klassisch'); }
  }
  root.classList.toggle('klassisch', saved());
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-layout-toggle]');
    if (!button) return;
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'layout-back';
    back.textContent = 'Zur Ansicht 2027';
    const bar = document.querySelector('.dm-top .dm-bar, header .header-nav');
    const display = document.querySelector('.lex-display');
    (display || bar)?.append(back);
    const register = document.querySelector('.dm-home details.register');
    const paths = document.querySelector('.dm-home .paths');
    const home = register?.parentNode;
    const after = register?.nextSibling;
    let wasOpen = register?.open;
    function apply(on) {
      root.classList.toggle('klassisch', on);
      button.hidden = false;
      button.textContent = on ? 'Zur Ansicht 2027' : 'Klassische Ansicht 2025';
      back.hidden = !display && !on;
      back.textContent = button.textContent;
      if (register && paths && home && paths.parentNode === home) {
        if (on && register.nextSibling !== paths) {
          wasOpen = register.open;
          paths.before(register);
          register.open = true;
        } else if (!on && register.nextSibling === paths) {
          home.insertBefore(register, after);
          register.open = wasOpen;
        }
      }
    }
    function change(event) {
      const on = !root.classList.contains('klassisch');
      try { localStorage.setItem(key, on ? 'klassisch' : '2027'); } catch {}
      apply(on);
      if (event.currentTarget === back && display) return;
      const target = on && bar ? back : document.querySelector('.dm-brand, .header-nav a');
      target?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
    button.addEventListener('click', change);
    back.addEventListener('click', change);
    apply(saved());
    window.addEventListener('pageshow', event => { if (event.persisted) apply(saved()); });
    window.addEventListener('storage', event => { if (event.key === key || !event.key) apply(saved()); });
  });
})();
