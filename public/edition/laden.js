// Immer nur den für den Einstieg benötigten Wortbestand laden.
(()=>{
 const status=document.querySelector('#total');
 const mode=new URLSearchParams(location.search).get('bereich') || document.querySelector('.searchpage').dataset.collection;
 const load=path=>new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='/edition/'+path; script.onload=resolve;script.onerror=reject;
  document.head.append(script)
 });
 const start=mode==='Top'||mode==='Schnellstart';
 status.textContent='Begriffe werden geladen …';
 status.setAttribute('aria-busy','true');
 const failed=()=>{
  status.removeAttribute('aria-busy');
  status.textContent='Die Suchliste konnte nicht geladen werden. Bitte lade die Seite neu oder wähle oben einen Buchstaben.';
 };
 window.loadLexicon=()=>load('lexikon.js');
 window.lexiconError=failed;
 load(start?'auszug.js':'lexikon.js').catch(()=>window.loadLexicon()).then(()=>{
  status.removeAttribute('aria-busy');
  return load('suche.js')
 }).catch(failed)
})();
