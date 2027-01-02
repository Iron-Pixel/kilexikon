"use strict";
const fold=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]/g,'');
// Zusätzliche Suchwege ohne Änderung der Artikel. 0 = direkt, 0.5 = erklärt, 2 = verwandt.
const routesByTerm = new Map(Object.entries({
  "Rückkopplung": {"T201.html":0},
  "Feedbackschleife": {"T201.html":0},
  "Biometric Data": {"T55.html":0},
  "Black Box": {"T58.html":0},
  "Blackbox": {"T58.html":0},
  "Black-Box-KI": {"T58.html":0},
  "KI-Systeme": {"T352.html":0},
  "KI-Lebenszyklus": {"T387.html":0},
  "AI Lifecycle": {"T387.html":0},
  "Mehragentensystem": {"T429.html":0},
  "Quelloffene Software": {"L2894":0},
  "Quelloffen": {"L2894":0},
  "Rechnungsverarbeitung": {"L3507":0.5},
  "Zero-Shot": {"T584.html":0},
  "Zero-Shot-Lernen": {"T584.html":0},
  "Input Data": {"L812":0},
  "Bilderweiterung": {"L2969":0,"L2968":0},
  "Meta-Prompting": {"modelle.html#jargon-metaprompt":0},
  "Prädiktive Wartung": {"T600.html":0},
  "Vorausschauende Analyse": {"datenorganisation.html#jargon-predictive-analytics":0},
  "Prädiktive Analyse": {"datenorganisation.html#jargon-predictive-analytics":0},
  "Robotik": {"L3637":0},
  "Bildskalierung": {"L3693":0},
  "Scaling": {"L1044":0},
  "SKILL.md": {"projektmanagement.html#jargon-agent-skills":0.5,"L3810":0.5},
  "Skills": {"projektmanagement.html#jargon-agent-skills":0,"L3810":0,"W91":0},
  "Faltungsnetz": {"T103.html":0},
  "ConvNet": {"T103.html":0},
  "Transparenzpflichten": {"T548.html":0},
  "Artikel 50 EU-KI-Verordnung": {"T548.html":0},
  "Art. 50 AI Act": {"T548.html":0},
  "Artikel 50 KI-Verordnung": {"T548.html":0},
  "Artikel 50 AI Act": {"T548.html":0},
  "Severity": {"L3715":0},
  "Kling": {"W54":0},
  "Runway (RunwayML)": {"T513.html":0},
  "Runway / RunwayML": {"T513.html":0},
  "Datenleck": {"Q13":0,"Q09":0},
  "Datenpanne": {"Q13":2},
  "Target Leakage": {"Q09":0.5},
  "Governance für KI": {"T27.html":0,"ki-einfuehrung.html#jargon-governance":0},
  "KI-Einsatz außerhalb der betrieblichen Freigabe": {"T514.html":0},
  "Empfehlungsmaschine": {"T171.html":0},
  "Recommender System": {"T171.html":0},
  "Einbettung": {"T167.html":0},
  "Embedding-Vektor": {"T167.html":0},
  "Technischer Machbarkeitsnachweis": {"G063.html":0},
  "Konzeptnachweis": {"G063.html":0},
  "Vibe-Programmierung": {"T560.html":0},
  "Sprachagent": {"T566.html":0},
  "AI Voice Agent": {"T566.html":0},
  "Akzeptanzkriterien": {"G001.html":0},
  "Auditspur": {"governance.html#jargon-audit-trail":0},
  "Geschäftsbegründung": {"G013":0},
  "Pilotprojekt": {"G061.html":2},
  "Pilotphase": {"G061.html":2},
  "Anbieterabhängigkeit": {"kipraxis.html#jargon-anbieterbindung":0},
  "Logging": {"G121":0},
  "Protokollierung": {"G121":0,"N-FJ-48":0,"T417.html":2},
  "KI-Verzeichnis": {"T10.html":2,"L939":2},
  "Custom GPTs": {"T109.html":0},
  "GPTs": {"T109.html":0,"T234.html":0},
  "Datensee": {"T120.html":0},
  "Data Minimization": {"T126.html":0},
  "Produktempfehlungen": {"T171.html":2},
  "Few-Shot": {"T205.html":0,"T204.html":0},
  "Frontier-Modell": {"T214.html":0},
  "Konfabulation": {"T255.html":0},
  "Local AI": {"T399.html":0,"W182":0},
  "Verstärkendes Lernen": {"T45.html":0},
  "Open-Weights-Modell": {"T463.html":0},
  "Orchestrierung": {"T467.html":0},
  "Speicherort von Daten": {"T591.html":0},
  "Stimmklon": {"T599.html":2},
  "Konnektoren": {"T603.html":0},
  "Prompt Library": {"T626.html":0},
  "Kündigungsprognose": {"T76.html":0},
  "Evals": {"T181.html":0},
  "SpaceXAI": {"W392":2},
  "KI-Governance": {"T27.html":0,"ki-einfuehrung.html#jargon-governance":0},
  "AI Governance": {"T27.html":0,"ki-einfuehrung.html#jargon-governance":0},
  "Governance": {"ki-einfuehrung.html#jargon-governance":0,"T27.html":0},
  "Skill": {"L3810":0,"projektmanagement.html#jargon-agent-skills":0},
  "Data Leakage": {"Q13":0,"Q09":0},
  "Rechnungserkennung": {"L3507":0},
  "Invoice Processing": {"L3507":0.5},
  "automatische Rechnungsverarbeitung": {"L3507":0},
  "XAI": {"W392":0,"T179.html":0}
}).map(([name, routes]) => [fold(name), routes]));
const multipleMeanings = new Set(["automatische Rechnungsverarbeitung","KI-Verzeichnis","Zero-Shot","Meta-Prompting","Scaling","Skills","Datenleck","Governance für KI","Einbettung","Protokollierung","GPTs","Few-Shot","Local AI","Stimmklon","Governance","Skill","Data Leakage","XAI"].map(fold));
function lesedaten(x){
 const info=window.LESEHILFE;
 if(!info || !Object.hasOwn(info.deutsch,x.titel))return x;
 const name=Object.hasOwn(info.titel,x.titel)?info.titel[x.titel]:x.titel;
 const extra=name!==x.titel?[name]:[];
 if(x.titel==='EU-KI-Verordnung')extra.push('AI Act (EU-KI-Verordnung)','Artificial Intelligence Act');
 if(x.titel==='Deep Research')extra.push('Gründliche Recherche','Vertiefte Recherche');
 return {...x,anzeige:name,kurz:info.jeArtikel?.[x.id] ?? info.deutsch[x.titel],suchhilfe:[...(x.suchhilfe||[]),...extra],text:x.titel==='Deep Research'?info.deep:x.text};
}
const makeList=entries=>entries.map(lesedaten).map(x=>({...x,n:[x.titel,...x.alias,...(x.suchhilfe||[])].map(fold),explained:(x.erklaert||[]).map(fold),related:(x.suchthemen||[]).map(fold),rel:x.verwandt.map(fold),body:fold(x.text)}));
const directory=JSON.parse(document.getElementById('br-data').textContent);
window.LESEHILFE=directory.lesehilfe;
const industry=document.getElementById('branche');
const externalTools=makeList(Object.entries(directory.external).map(([id,[titel,link,text]])=>({
 id,titel,link,text,alias:[],verwandt:[],art:'Werkzeuge'
})));
let list=makeList(window.LEX);
function directoryEntries(){
 return list.filter(x=>x.art==='Werkzeuge'||directory.tasks[x.id]).concat(externalTools);
}
function searchTerm(input) {
 const plain = input.trim().replace(/^(?:was (?:ist|sind|bedeutet|heißt|heisst)|wer ist)\s+(?:(?:ein|eine|der|die|das)\s+)?/i,'').replace(/[?!.]+$/,'').trim();
 return plain || input.trim();
}
function oneEdit(a,b) {
 if (Math.abs(a.length-b.length)>1 || a===b) return false;
 if (a.length>b.length) return oneEdit(b,a);
 let i=0;
 while (i<a.length && a[i]===b[i]) i++;
 if (a.length!==b.length) return a.slice(i)===b.slice(i+1);
 if (a.slice(i+1)===b.slice(i+1)) return true;
 return a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2);
}
const hint = document.createElement('div');
hint.className='search-hint';
document.getElementById('total').before(hint);
// Zwei Fehler nur bei längeren Wörtern mit gemeinsamem Anfang oder Ende.
function withinTwoEdits(a,b) {
 if (Math.min(a.length,b.length)<6 || Math.abs(a.length-b.length)>2) return false;
 if (!b.startsWith(a.slice(0,2)) && !b.endsWith(a.slice(-3))) return false;
 let previous=Array.from({length:b.length+1},(_,i)=>i);
 let older;
 for (let i=1;i<=a.length;i++) {
   const row=[i];
   for (let j=1;j<=b.length;j++) {
     const replacement=previous[j-1]+Number(a[i-1]!==b[j-1]);
     row[j]=Math.min(previous[j]+1,row[j-1]+1,replacement);
     if (i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) {
       row[j]=Math.min(row[j],older[j-2]+1);
     }
   }
   if (Math.min(...row)>2) return false;
   older=previous;
   previous=row;
 }
 return previous[b.length]<=2;
}
function suggestion() {
 hint.replaceChildren();
 hint.hidden=true;
 if (hits.length || area.value!=='Alle Bereiche') return;
 const input=fold(searchTerm(query));
 if (input.length<5 || input.length>48 || /\d/.test(input)) return;
 const matches=new Map();
 for (const x of list) {
   const name=x.n[0];
   if (name.length>=5 && !/\d/.test(name) && oneEdit(input,name)) matches.set(name,x.titel);
   if (matches.size>1) return;
 }
 if (!matches.size && input.length>=6) {
   for (const x of list) {
     const name=x.n[0];
     if (!/\d/.test(name) && withinTwoEdits(input,name)) matches.set(name,x.titel);
     if (matches.size>1) return;
   }
 }
 if (matches.size!==1) return;
 const link=document.createElement('a');
 link.textContent=matches.values().next().value;
 const url=linkFor(1,'');
 url.searchParams.set('q',link.textContent);
 link.href=url.href;
 hint.append('Meintest du „',link,'“?');
 hint.hidden=false;
}
function lesekarte(c,topic,heading=true){
 const box=document.createElement('article');
 box.className='lesekarte'; box.dataset.begriff=c.id;
 const add=(tag,content)=>{const el=document.createElement(tag);el.textContent=content;box.append(el);return el};
 if(topic)add('small',topic);
 if(heading)add('h3',c.t);
 add('p',c.d).style.fontWeight='bold';
 add('p',c.p);
 const example=add('p',c.b); example.className='praxis';
 const label=document.createElement('strong');label.textContent='Beispiel';example.prepend(label,document.createElement('br'));
 add('p',c.m).style.fontWeight='bold';
 const link=add('a','Im A–Z nachschlagen →');link.href=c.url;
 const details=add('details','');const summary=document.createElement('summary');summary.textContent='Quellen';details.append(summary);
 for(const url of c.q){
   const el=document.createElement('a');el.href=url;el.textContent=new URL(url).hostname;details.append(el,document.createElement('br'));
 }
 return box;
}
function find(term,area,letter=''){
 term=searchTerm(term);
 const spelling=term.toLowerCase().replace(/ae/g,'ä').replace(/oe/g,'ö').replace(/ue/g,'ü');
 if (spelling!==term.toLowerCase() && !list.some(x=>x.n.includes(fold(term))) && list.some(x=>x.n.includes(fold(spelling)))) term=spelling;
 const routes=routesByTerm.get(fold(term));
 const order=Object.keys(routes||{});
 const k=fold(term),words=term.trim().split(/\s+/).map(fold).filter(Boolean);
 const result=[];
 if(term.trim()&&!k)return result;
 const tools=area==='Werkzeuge';
 const sector=tools?industry.value:'';
 const reading=area==='Schnellstart' && directory.lesetexte;
 for(let x of tools?directoryEntries():list){
 if(reading){
   const c=Object.hasOwn(reading,x.id)?reading[x.id]:null;
   if(!c)continue;
   const title=c.t;
   x={...x,start:true,titel:title,thema100:c.id==='skills'?'Agenten und Werkzeuge':x.thema100,
     n:[fold(title),...x.n,fold(c.d)],body:fold([c.p,c.b,c.m].join(' ')),reading:c};
 }
 if(area==='Alle Bereiche' && x.hauptartikel)continue;
 const use=directory.tasks[x.id]?.[sector];
 if(sector&&!use)continue;
 if(area==='Schnellstart'?!x.start:area==='Top'?!x.top:area==='A–Z'?false:!tools&&area!=='Alle Bereiche'&&x.art!==area)continue;
 if(letter&&!x.n[0].startsWith(fold(letter)))continue;
 // Nur Namen und echte Synonyme dürfen die direkte Antwort auslösen.
 let score=!k || x.n.includes(k) ? 0
   : x.explained.includes(k) ? 0.5
   : x.n.some(s=>s.startsWith(k)) ? 1
   : x.related.includes(k) || x.rel.includes(k) ? 2
   : x.n.some(s=>s.includes(k)) ? 3
   : x.explained.some(s=>s.includes(k)) || x.related.some(s=>s.includes(k)) ? 3.5
   : words.length&&words.every(w=>x.body.includes(w))&&k.length>3?4:9;
 if(routes && Object.hasOwn(routes,x.id)) score=score===0 ? 0 : routes[x.id];
 if(score===9&&tools&&k.length>=3&&fold(use||'').includes(k))score=4;
 if(score<9)result.push({x,score});
 }
 const exactTitle = x => x.n[0]===k && x.art==='Lexikon';
 const rank = x => routes && Object.hasOwn(routes,x.id) ? order.indexOf(x.id) : order.length;
 return result.sort((a,b)=>a.score-b.score || rank(a.x)-rank(b.x) || Number(exactTitle(b.x))-Number(exactTitle(a.x)) || (k||a.x.titel===b.x.titel?Number(b.x.top)-Number(a.x.top):0)||a.x.titel.localeCompare(b.x.titel,'de'));
}
let urls=window.LEX_URLS;
const $=s=>document.querySelector(s), q=$('#q'),area=$('#area'),group=$('#auswahl'),topic=$('#thema100'),bar=$('#pages');
const top100Order = new Intl.Collator('de', { sensitivity: 'base', ignorePunctuation: true });
let hits=[],page=1,letter='',query='';
let expanded=false;
const more=document.createElement('button');
more.type='button';
more.className='remember';
more.hidden=true;
$('#results').after(more);
more.onclick=()=>{
 expanded=!expanded;
 render();
 save();
 if (expanded) $('.other-results')?.scrollIntoView({block:'start'});
 else $('#total').scrollIntoView({block:'start'});
};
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
 if (expanded && area.value==='Alle Bereiche') u.searchParams.set('mehr','1');
 else u.searchParams.delete('mehr');
 if(document.querySelector('.searchpage').dataset.collection) u.pathname='/suche/';
 for(const [k,v] of Object.entries({q:query,branche:area.value==='Werkzeuge'?industry.value:'',bereich:area.value==='Alle Bereiche'?'':area.value,gruppe:group.disabled?'':group.value,thema:topic.disabled?'':topic.value,buchstabe:initial,seite:n>1?String(n):''}))v?u.searchParams.set(k,v):u.searchParams.delete(k);
 return u
}
function updateLetters(top,basic){
 alphabet.hidden=false;
 if(!top&&!basic){
  if(alphabet.contains(allLetters))alphabet.innerHTML=originalLetters;
  alphabet.setAttribute('aria-label','Alphabet');
  letter='';return
 }
 const available=new Set(hits.map(({x})=>first(x)));
 if(!available.has(letter))letter='';
 alphabet.setAttribute('aria-label',(basic?'Top 100':'Top 600')+' nach Anfangsbuchstaben filtern');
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
 suggestion();
 const leading=hits[0];
 const direct=!!query.trim() && leading?.score===0 && area.value==='Alle Bereiche';
 more.hidden=true;
 let foldedCount=0;
 for(const {x,score} of hits.slice(i,i+step)){if(x.reading){
   $('#results').append(lesekarte(x.reading,x.reading.id==='skills'?'Zusatz · Skills':x.thema100));
   continue;
 }
 let a=document.createElement('a');a.className='entry';a.href=x.link||urls[x.id];
 if(x.link){a.target='_blank';a.rel='noopener noreferrer'}
 const usage=area.value==='Werkzeuge'?directory.tasks[x.id]?.[industry.value]:'';
 for(let [tag,v] of [['small',(x.top?(x.start?'Top 100 · ':'Top 600 · '):'')+(area.value==='Schnellstart'?x.thema100:area.value==='Top'?x.auswahl:(x.link?'Externe Quelle':(x.rubrik||x.art)))+(score===0.5?' · Im Artikel erklärt':score===2||score===3.5?' · Verwandtes Thema':score===4?' · Im Text':'')],['h3',(x.anzeige||x.titel)+(x.link?' ↗':' →')],['p',usage||x.text]]){if(tag==='p' && x.kurz){
   const de=document.createElement('strong');
   de.lang='de';de.textContent=x.kurz;a.append(de);
 }
 let el=document.createElement(tag);el.textContent=v;a.append(el)}$('#results').append(a)}
 if (direct && page===1 && multipleMeanings.has(fold(searchTerm(query)))) {
   Array.from($('#results').children).forEach((card,index)=>{
     if(hits[index].score===0){
       card.classList.add('direct-answer');
       card.querySelector('small').prepend('Direkter Treffer · ');
     }
   });
 } else if (direct && page===1) {
   const cards=Array.from($('#results').children);
   const primary=cards[0];
   primary.classList.add('direct-answer');
   primary.querySelector('small').prepend('Direkter Treffer · ');
   const variants=cards.slice(1).filter((card,index)=>hits[index+1].x.n[0]===leading.x.n[0]);
   if (variants.length) {
     const section=document.createElement('details');
     section.className='variants';
     const summary=document.createElement('summary');
     summary.textContent=leading.x.titel+' in weiteren Bereichen ('+variants.length+')';
     section.append(summary,...variants);
     primary.after(section);
   }
   if (cards.length>variants.length+1) {
     const heading=document.createElement('h2');
     heading.className='other-results';
     heading.textContent='Weitere Treffer';
     primary.parentElement.querySelector(':scope > .entry:not(.direct-answer)').before(heading);
     const count=hits.length-variants.length-1;
     more.hidden=false;
     more.textContent=expanded?'Weitere Treffer ausblenden':count===1?'Einen weiteren Treffer zeigen':count+' weitere Treffer zeigen';
     more.setAttribute('aria-expanded',String(expanded));
     if (!expanded) {
       foldedCount=count;
       heading.hidden=true;
       for (const card of cards.slice(1)) {
         if (card.parentElement===$('#results')) card.hidden=true;
       }
     }
   }
 }
 const alias=$('#act-quer');
 if(alias) alias.hidden=page!==1 || (!!letter && letter!=='a') || !!query.trim() || !!topic.value || !!group.value || !['Top','Schnellstart'].includes(area.value);
 const showIntro = area.value==='Alle Bereiche' ||
   (area.value==='Top' && !group.value) ||
   (area.value==='Schnellstart' && !topic.value);
 $('#ai-auftakt').hidden = !showIntro || page!==1 || !!letter || !!query.trim();
 const aiExplanation = $('#ai-erklaerung');
 const reading=area.value==='Schnellstart' && directory.lesetexte;
 if(aiExplanation) aiExplanation.hidden = !!reading || !['Schnellstart','Top'].includes(area.value);
 if(directory.lesetexte){
   const intro=$('#ai-auftakt');
   intro.querySelector('.lesekarte')?.remove();
   if(reading) intro.append(lesekarte(reading.ai,'',false));
   document.getElementById('act-lesekarte')?.remove();
   if(reading && alias && !alias.hidden){
     const act=lesekarte(reading.act,'Auch unter A');
     act.id='act-lesekarte';alias.hidden=true;
     const firstCard=$('#results').firstElementChild;
     if(firstCard?.dataset.begriff==='w31')firstCard.after(act);else $('#results').prepend(act);
   }
 }
 bar.hidden=pages<=1;$('#back').disabled=page===1;$('#next').disabled=page===pages;
 $('#pageno').textContent='Seite '+page+' von '+pages;
 $('#total').textContent=(letter?'Anfangsbuchstabe '+letter.toUpperCase()+' · ':'')+(hits.length?(hits.length===1?'1 Ergebnis':hits.length+' Ergebnisse'+(pages>1?' · '+(i+1)+' bis '+Math.min(i+step,hits.length):'')):'Kein Treffer. Versuche ein anderes Wort oder wähle alle Bereiche.');
 if (foldedCount) {
   bar.hidden=true;
   $('#total').textContent='Passender Eintrag';
 }
 if (!hint.hidden) $('#total').textContent='Kein genauer Treffer für „'+query+'“.';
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
 const title=selected?'Tools · '+selected[0]:tools?'Die Top KI-Tools 2026':basic?'Die Top 100 KI-Wörter':top?'Top 600 KI-Begriffe':'Begriffe nachschlagen';
 $('h1').textContent=title; document.title=title+' · KI-Lexikon';
 const guide=$('#guide');
 const selection=$('#selection');
 selection.hidden=tools;
 selection.textContent=basic?'Wie wurden die Wörter ausgewählt?':top?'Wie wurden die Begriffe ausgewählt?':'Was bedeuten Top 100 und Top 600?';
 if(basic){
   const lines = [
     "Endlich mitreden, wenn andere Fachchinesisch sprechen.",
     "Wer sich zum ersten Mal mit KI beschäftigt, weiß oft noch gar nicht, wonach er suchen soll. Deshalb habe ich hier die Wörter zusammengestellt, die dir in Gesprächen, in den Nachrichten und im Berufsalltag immer wieder begegnen.",
     "Zu jedem Begriff findest du eine verständliche Erklärung, ein Beispiel und einen Merksatz. So kannst du beim nächsten Gespräch leichter folgen, gezielt nachfragen und selbst mitreden.",
     "Die Top 100 sind meine persönliche redaktionelle Auswahl und keine wissenschaftlich ermittelte Rangliste. Zusätzlich findest du unter S den Begriff Skills."
   ];
   guide.replaceChildren(...lines.map((text,i)=>{
     const line=document.createElement(['strong','span','span','em'][i]);
     line.style.cssText='display:block;max-width:76ch;margin-bottom:.5em';
     line.textContent=text;
     return line;
   }));
 }else if(top){
   const teaser=document.createElement('strong');
   teaser.textContent='Für alle, die bei KI genauer Bescheid wissen wollen.';
   const explanation='Die Top 600 enthalten die Top 100 und 500 weitere Begriffe, die in der KI-Debatte und in verschiedenen Berufen wichtig sind. Zu jedem Begriff findest du eine Erklärung, ein Praxisbeispiel und eine Quelle zum Weiterlesen.';
   guide.replaceChildren(teaser,document.createElement('br'),explanation+' Die Liste ist eine redaktionelle Auswahl und keine Rangliste.');
 }else{
   guide.textContent=selected?'Zehn ausgewählte Werkzeuge für diesen Bereich. Links mit ↗ öffnen eine externe Seite.':tools?'Hier findest du Tools, Anbieter und Technik für unterschiedliche Aufgaben.':'Gib ein Wort ein oder wähle einen Anfangsbuchstaben.';
   if(tools) guide.append(' Die redaktionelle Auswahl ist keine vollständige Marktübersicht und keine Kaufempfehlung. Funktionen und Preise können sich ändern.');
 }
 updateLetters(top,basic);if(inTools)alphabet.hidden=true;
 if(!query.trim()){
  if(basic) hits.sort((a,b)=>top100Order.compare(a.x.titel,b.x.titel));
  else hits.sort((a,b)=>Number(/^[0-9]/.test(a.x.titel))-Number(/^[0-9]/.test(b.x.titel)) || a.x.titel.localeCompare(b.x.titel,'de') || Number(b.x.top)-Number(a.x.top));
 }
 render(scroll)
}
function restore(){
 const params=new URLSearchParams(location.search);
 expanded=params.get('mehr')==='1'||Number(params.get('seite'))>1;
 const initialMode=document.querySelector('.searchpage').dataset.collection;
 if(initialMode && !location.pathname.startsWith('/suche/') && !params.has('bereich')) params.set('bereich',initialMode);
 for(const [el,k] of [[area,'bereich'],[topic,'thema'],[group,'gruppe'],[industry,'branche']]){el.value=params.get(k)||'';if(el.selectedIndex<0)el.selectedIndex=0}
 letter=(params.get('buchstabe')||'').toLowerCase();q.value=query=params.get('q')||'';page=Number(params.get('seite'))||1;run()
}
function change(e){
 expanded=false;
 if(e?.target===industry)q.value='';
 if(e?.target===area)industry.value='';
 query=q.value;letter='';page=1;run();save()}
for(const el of [group,area,topic,industry])el.onchange=change;
q.form.onsubmit=e=>{e.preventDefault();change()};
$('#back').onclick=()=>pick(page-1);
$('#next').onclick=()=>pick(page+1);
window.addEventListener('popstate',restore);restore();

