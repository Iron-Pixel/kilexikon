"use strict";
const fold=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]/g,'');
const makeList=entries=>entries.map(x=>({...x,n:[x.titel,...x.alias,...(x.suchhilfe||[])].map(fold),rel:x.verwandt.map(fold),body:fold(x.text)}));
const directory=JSON.parse(document.getElementById('br-data').textContent);
const industry=document.getElementById('branche');
const externalTools=makeList(Object.entries(directory.external).map(([id,[titel,link,text]])=>({
 id,titel,link,text,alias:[],verwandt:[],art:'Werkzeuge'
})));
let list=makeList(window.LEX);
function directoryEntries(){
 return list.filter(x=>x.art==='Werkzeuge'||directory.tasks[x.id]).concat(externalTools);
}
function find(term,area,letter=''){
 const k=fold(term),words=term.trim().split(/\s+/).map(fold).filter(Boolean);
 const result=[];
 if(term.trim()&&!k)return result;
 const tools=area==='Werkzeuge';
 const sector=tools?industry.value:'';
 for(const x of tools?directoryEntries():list){
 const use=directory.tasks[x.id]?.[sector];
 if(sector&&!use)continue;
 if(area==='Schnellstart'?!x.start:area==='Top'?!x.top:area==='A–Z'?false:!tools&&area!=='Alle Bereiche'&&x.art!==area)continue;
 if(letter&&!x.n[0].startsWith(fold(letter)))continue;
 let score=!k?0:x.n.includes(k)?0:x.n.some(s=>s.startsWith(k))?1:x.rel.includes(k)?2:x.n.some(s=>s.includes(k))?3:words.length&&words.every(w=>x.body.includes(w))&&k.length>3?4:9;
 if(score===9&&tools&&k.length>=3&&fold(use||'').includes(k))score=4;
 if(score<9)result.push({x,score});
 }
 return result.sort((a,b)=>a.score-b.score||(k||a.x.titel===b.x.titel?Number(b.x.top)-Number(a.x.top):0)||a.x.titel.localeCompare(b.x.titel,'de'));
}
let urls=window.LEX_URLS;
const $=s=>document.querySelector(s), q=$('#q'),area=$('#area'),group=$('#auswahl'),topic=$('#thema100'),bar=$('#pages');
let hits=[],page=1,letter='',query='';
const alphabet=$('.searchpage .az'), originalLetters=alphabet.innerHTML;
const allLetters=document.createElement('a');
allLetters.textContent='Alle';
allLetters.setAttribute('aria-label','Alle Anfangsbuchstaben');
const quick=document.createElement('div');
quick.className='page-choice';
quick.innerHTML='<label for="jump">Seite wählen</label><select id="jump"></select>';
$('#total').after(quick);
const jump=$('#jump');
function first(x){const c=fold(x.titel)[0];return /[0-9]/.test(c)?'0':c}
function linkFor(n,initial=letter){
 const u=new URL(location.href);
 if(document.querySelector('.searchpage').dataset.collection) u.pathname='/suche/';
 for(const [k,v] of Object.entries({q:query,branche:area.value==='Werkzeuge'?industry.value:'',bereich:area.value==='Alle Bereiche'?'':area.value,gruppe:group.disabled?'':group.value,thema:topic.disabled?'':topic.value,buchstabe:initial,seite:n>1?String(n):''}))v?u.searchParams.set(k,v):u.searchParams.delete(k);
 return u
}
function updateLetters(top,basic){
 alphabet.hidden=basic;
 if(!top){
  if(alphabet.contains(allLetters))alphabet.innerHTML=originalLetters;
  alphabet.setAttribute('aria-label','Alphabet');
  letter='';return
 }
 const available=new Set(hits.map(({x})=>first(x)));
 if(!available.has(letter))letter='';
 alphabet.setAttribute('aria-label','Top 600 nach Anfangsbuchstaben filtern');
 alphabet.prepend(allLetters);
 for(const el of alphabet.querySelectorAll('a')){
  const c=el===allLetters?'':el.textContent.toLowerCase();
  el.hidden=!!c&&!available.has(c);
  el.href=linkFor(1,c).href;
  if(c===letter)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
  el.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
   e.preventDefault();letter=c;page=1;q.value=query;run(true);save()
  };
 }
 if(letter)hits=hits.filter(({x})=>first(x)===letter);
}
function pick(n){
 q.value=query;page=n;render(true);save()
}
jump.onchange=()=>pick(Number(jump.value));
function pageChoice(step,pages){
 quick.hidden=area.value!=='Top'||pages<2;
 jump.replaceChildren();
 if(quick.hidden)return;
 for(let n=1;n<=pages;n++){
  const start=(n-1)*step,end=Math.min(n*step,hits.length);
  const option=document.createElement('option');
  option.value=String(n);
  option.textContent=n+' von '+pages+' · '+(start+1)+'–'+end;
  jump.append(option)
 }
 jump.value=String(page);
}
function render(scroll=false){
 const step=area.value==='Top'?50:area.value==='Schnellstart'?10:25;
 const pages=Math.max(1,Math.ceil(hits.length/step));
 page=Math.min(pages,Math.max(1,Number.isSafeInteger(page)?page:1));
 $('#tools2026').hidden=!!industry.value||area.value!=='Werkzeuge'||page!==1||!!letter||!!query.trim();
 pageChoice(step,pages);const i=(page-1)*step;
 $('#results').replaceChildren();
 for(const {x,score} of hits.slice(i,i+step)){let a=document.createElement('a');a.className='entry';a.href=x.link||urls[x.id];
 if(x.link){a.target='_blank';a.rel='noopener noreferrer'}
 const usage=area.value==='Werkzeuge'?directory.tasks[x.id]?.[industry.value]:'';
 for(let [tag,v] of [['small',(x.top?(x.start?'Top 100 · ':'Top 600 · '):'')+(area.value==='Schnellstart'?x.thema100:area.value==='Top'?x.auswahl:(x.link?'Externe Quelle':(x.rubrik||x.art)))+(score===4?' · Im Text':score===2?' · Verwandter Ausdruck':'')],['h3',x.titel+(x.link?' ↗':' →')],['p',usage||x.text]]){let el=document.createElement(tag);el.textContent=v;a.append(el)}$('#results').append(a)}
 $('#ai-auftakt').hidden=!(page===1&&!letter&&!query.trim()&&((area.value==='Top'&&!group.value)||area.value==='Alle Bereiche'));
 bar.hidden=pages<=1;$('#back').disabled=page===1;$('#next').disabled=page===pages;
 $('#pageno').textContent='Seite '+page+' von '+pages;
 $('#total').textContent=(letter?'Anfangsbuchstabe '+letter.toUpperCase()+' · ':'')+(hits.length?(hits.length===1?'1 Ergebnis':hits.length+' Ergebnisse'+(pages>1?' · '+(i+1)+' bis '+Math.min(i+step,hits.length):'')):'Kein Treffer. Versuche ein anderes Wort oder wähle alle Bereiche.');
 if(scroll){$('#total').focus({preventScroll:true});$('#total').scrollIntoView({block:'start'})}
}
function save(){
 const u=linkFor(page);
 if(u.href!==location.href)history.pushState(null,'',u.href);
}
let fullRequest;
function needFull(mode){
 return mode!=='Top'&&mode!=='Schnellstart'&&window.LEX.length===600&&window.loadLexicon;
}
function expandIndex(){
 if(fullRequest)return fullRequest;
 $('#results').replaceChildren();bar.hidden=quick.hidden=alphabet.hidden=true;
 $('#ai-auftakt').hidden=$('#auswahlbox').hidden=$('#themen100').hidden=true;
 $('#total').textContent='Gesamtes Lexikon wird geladen …';
 fullRequest=window.loadLexicon().then(()=>{
  list=makeList(window.LEX);urls=window.LEX_URLS;
  fullRequest=null;run()
 }).catch(()=>{fullRequest=null;alphabet.innerHTML=originalLetters;alphabet.hidden=false;window.lexiconError()})
}


function run(scroll=false){
 if(needFull(area.value)){topic.disabled=group.disabled=true;expandIndex();return}
 hits=find(query,area.value);
 const register=document.querySelector('#top-register');
 if(register) register.hidden=area.value!==document.querySelector('.searchpage').dataset.collection || !!query || !!letter || !!group.value || !!topic.value;
 const basic=area.value==='Schnellstart',top=area.value==='Top';
 const inTools=area.value==='Werkzeuge';
 industry.disabled=$('#br-filter').hidden=!inTools;
 const selected=inTools&&directory.areas[industry.value];
 const jumpTo=$('#br-jump');
 jumpTo.hidden=!selected;
 if(selected)jumpTo.href=selected[1];
 $('#themen100').hidden=topic.disabled=!basic;
 $('#auswahlbox').hidden=group.disabled=!top;
 if(basic&&topic.value)hits=hits.filter(({x})=>x.thema100===topic.value);
 if(top&&group.value)hits=hits.filter(({x})=>x.auswahl===group.value);
 document.querySelectorAll('.navlinks a').forEach(a=>{if(top?a.hasAttribute('data-top'):basic?a.hasAttribute('data-start'):a.getAttribute('href')==='/suche/')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const tools=area.value==='Werkzeuge';
 const title=selected?'Tools · '+selected[0]:tools?'Die Top KI-Tools 2026':basic?'Top 100 KI-Begriffe':top?'Top 600 KI-Begriffe':'Begriffe nachschlagen';
 $('h1').textContent=title; document.title=title+' · KI-Lexikon';
 const guide=$('#guide');
 const selection=$('#selection');
 selection.hidden=tools;
 selection.textContent=basic||top?'Wie wurden die Begriffe ausgewählt?':'Was bedeuten Top 100 und Top 600?';
 if(basic||top){
   const teaser=document.createElement('strong');
   teaser.textContent=basic?'Die wichtigsten KI-Begriffe zum Mitreden und Verstehen.':'Für alle, die bei KI genauer Bescheid wissen wollen.';
   const explanation=basic
     ? 'Diese 100 Begriffe begegnen dir im Beruf, in den Nachrichten und im Alltag immer wieder. In zehn Themen lernst du zum Beispiel, was ein Prompt ist und warum ein Chatbot manchmal Fakten erfindet.'
     : 'Die Top 600 enthalten die Top 100 und 500 weitere Begriffe, die in der KI-Debatte und in verschiedenen Berufen wichtig sind. Zu jedem Begriff findest du eine Erklärung, ein Praxisbeispiel und eine Quelle zum Weiterlesen.';
   guide.replaceChildren(teaser,document.createElement('br'),explanation);
 }else{
   guide.textContent=selected?'Zehn ausgewählte Werkzeuge für diesen Bereich. Links mit ↗ öffnen eine externe Seite.':tools?'Alle Einträge zu Tools, Anbietern und Technik durchsuchen':'Gib ein Wort ein oder wähle einen Anfangsbuchstaben.';
 }
 updateLetters(top,basic);if(inTools)alphabet.hidden=true;
 if(!query.trim()){
  if(basic) hits.sort((a,b)=>a.x.folge100-b.x.folge100);
  else hits.sort((a,b)=>Number(/^[0-9]/.test(a.x.titel))-Number(/^[0-9]/.test(b.x.titel)) || a.x.titel.localeCompare(b.x.titel,'de') || Number(b.x.top)-Number(a.x.top));
 }
 render(scroll)
}
function restore(){
 const params=new URLSearchParams(location.search);
 const initialMode=document.querySelector('.searchpage').dataset.collection;
 if(initialMode && !location.pathname.startsWith('/suche/') && !params.has('bereich')) params.set('bereich',initialMode);
 for(const [el,k] of [[area,'bereich'],[topic,'thema'],[group,'gruppe'],[industry,'branche']]){el.value=params.get(k)||'';if(el.selectedIndex<0)el.selectedIndex=0}
 letter=(params.get('buchstabe')||'').toLowerCase();q.value=query=params.get('q')||'';page=Number(params.get('seite'))||1;run()
}
function change(e){
 if(e?.target===industry)q.value='';
 if(e?.target===area)industry.value='';
 query=q.value;letter='';page=1;run();save()}
for(const el of [group,area,topic,industry])el.onchange=change;
q.form.onsubmit=e=>{e.preventDefault();change()};
$('#back').onclick=()=>pick(page-1);
$('#next').onclick=()=>pick(page+1);
window.addEventListener('popstate',restore);restore();

