"use strict";
window.Lesen=(()=>{
 const $=id=>document.getElementById(id), synth=window.speechSynthesis;
 const bar=$('stimme'),report=$('lesestand'),start=$('alles'),pause=$('pause'),stop=$('ende'),back=$('zurueck'),forward=$('weiter'),speed=$('tempo');
 const supported=!!synth&&typeof window.SpeechSynthesisUtterance==='function';
 let available=[],page=[],queue=[],n=0,part=0,segments=[],token=0,held=false,current=null,mode='',highlight=null;
 const title=x=>x.title||x.titel;
 const lang=x=>x.lang||(/^(?:AI |OpenAI|Machine Learning|Deep Learning|Top.notch|Shadow |Data |Prompt|Agent |Large Language|Knowledge |Voice |Zero Data|Cloud |Human |No.Code|Code |State of|Retrieval |Feedback |Smart |Fine.Tuning|Business |Context |Generative AI|Deepfake|ChatGPT|Claude|Midjourney|GitHub|Text.to.|Open |Google |Microsoft |Product |Pay per |Cold |Warm |Self.|Image |Video |Training |API |Feature |Natural Language|Robotic |Large |Explainable )/i.test(title(x))&&!/[äöüß]/i.test(title(x))?'en':'de');
 const spoken=x=>x.sprache||({'AGENTS.md':'Agents Punkt M D','SOTA':'Sota','KI':'K I','KI-Agent':'K I Agent','KI-Assistent':'K I Assistent','API':'A P I','RAG':'Rag','LLM':'L L M','HR':'H R','AI':'A I'}[title(x)]||title(x));
 function sayable(text){
  return String(text).replace(/\s+/g,' ').replace(/z\.\s?B\./gi,'zum Beispiel').replace(/d\.\s?h\./gi,'das heißt').replace(/bzw\./gi,'beziehungsweise').replace(/u\.\s?a\./gi,'unter anderem').replace(/ggf\./gi,'gegebenenfalls').replace(/(\d)\s?%/g,'$1 Prozent').replace(/\b(KI|LLM|MCP|API|HR|EU|IT|OCR|DSGVO|CRM|KMU|PDF|AGI|GPU|CPU)\b/g,s=>[...s].join(' ')).replace(/(\b[A-Z] [A-Z])-([A-Za-zÄÖÜäöü])/g,'$1 $2').replace(/[\u201E\u201C\u201D]/g,'').trim()
 }
 function paragraphs(text){
  const words=sayable(text);
  if(!words)return [];
  if(words.length<=275)return [words];
  const sentences=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('de',{granularity:'sentence'}).segment(words)].map(z=>z.segment.trim()):words.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/u);
  const blocks=[];let buf='';
  for(let sentence of sentences){
   if(buf&&buf.length+sentence.length>274){blocks.push(buf);buf=''}
   while(sentence.length>275){
    const pre=sentence.slice(0,272);let cut=Math.max(pre.lastIndexOf(', '),pre.lastIndexOf('; '),pre.lastIndexOf(' – '));
    if(cut<110)cut=pre.lastIndexOf(' ');
    if(cut<1)cut=270;
    blocks.push(sentence.slice(0,cut+1).trim());sentence=sentence.slice(cut+1).trim();
   }
   buf+=(buf?' ':'')+sentence;
  }
  if(buf)blocks.push(buf);return blocks;
 }
 function spokenSections(x,includeExample){
  const result=[[spoken(x),lang(x)]];
  const body=x.hoertext||x.text;
  const example=x.hoerbeispiel||x.example||x.beispiel;
  if(body)for(const sentence of paragraphs(body))result.push([sentence,'de']);
  if(includeExample&&example){
   const quoted=/^[„“"]/.test(x.example||x.beispiel||'');
   const intro=quoted&&!x.hoerbeispiel?'Im Gespräch klingt das zum Beispiel so. ': (x.hoerbeispiel&&quoted?'Ein Beispiel. ':'Zum Beispiel. ');
   const sample=paragraphs((/^(Beispiel|Zum Beispiel|Ein Beispiel)\b/i.test(example)?'':intro)+example);
   for(const sentence of sample)result.push([sentence,'de']);
  }
  return result
 }
 function voices(){
  available=supported?synth.getVoices().filter(v=>v.localService===true&&/^(de|en)(-|_|$)/i.test(v.lang)):[];
  const langs=[...new Set(available.map(v=>v.lang.slice(0,2).toLowerCase()))];
  $('stimmhilfe').textContent=!supported?'Dieser Browser unterstützt keine Vorlesestimme. Alle Texte und die übrigen Übungen sind weiterhin zugänglich.':!available.length?'Noch keine lokale deutsche oder englische Stimme verfügbar. Die Texte und die übrigen Übungen bleiben nutzbar.':langs.length===1?'Nur eine Sprache verfügbar. Auch fremdsprachige Begriffe werden mit der vorhandenen Stimme gesprochen.':'Die Wiedergabe verwendet lokale deutsche und englische Stimmen.';
  document.querySelectorAll('[data-voice]').forEach(btn=>{btn.disabled=!available.length;});
  controls();
 }
 function controls(){
  const running=queue.length>0;
  start.hidden=!page.length;start.disabled=!available.length;
  pause.disabled=stop.disabled=!running;
  document.querySelectorAll('[data-reading-stop]').forEach(button=>{button.disabled=!running});
  back.disabled=!running||n===0;forward.disabled=!running||n+1>=queue.length;
  pause.textContent=held?'Fortsetzen':'Pause';
  if(highlight)highlight.classList.remove('spielend');
  highlight=running?document.getElementById(queue[n].id):null;
  if(highlight)highlight.classList.add('spielend');
 }
 function cancel(){token++;if(current&&supported)synth.cancel();current=null}
 function end(msg='Wiedergabe beendet.'){
  cancel();queue=[];held=false;report.textContent=msg;controls();
 }
 function play(){
  if(!queue.length||held)return;
  if(!available.length){end('Keine lokale Stimme verfügbar.');return}
  const [sentence,language]=segments[part];
  const voice=available.find(v=>v.lang.toLowerCase().replace('_','-')===(language==='en'?'en-us':'de-at'))||available.find(v=>v.lang.toLowerCase().startsWith(language))||available[0];
  const u=new SpeechSynthesisUtterance(sentence);
  u.lang=voice.lang;u.voice=voice;u.rate=Number(speed.value)*(part===0?1:0.97);current=u;
  const id=++token;
  u.onend=()=>{if(token!==id||held)return;current=null;
   if(++part<segments.length)play();else if(n+1<queue.length)jump(n+1);else end('Wiedergabe abgeschlossen.')};
  u.onerror=()=>{if(token===id)end('Die Stimme ist nicht verfügbar. Bitte erneut versuchen oder den Text verwenden.')};
  try{synth.speak(u)}catch{end('Die Wiedergabe konnte nicht starten.')}
 }
 function jump(index){
  if(index<0||index>=queue.length)return;
  cancel();n=index;part=0;held=false;const x=queue[n];
  segments=mode==='ganz'?spokenSections(x,$('mitbeispiel').checked):[[spoken(x),lang(x)]];
  report.textContent=(n+1)+' von '+queue.length+' · '+title(x);
  controls();play();
 }
 function read(xs,how='ganz'){
  if(!xs.length)return;
  if(!available.length){voices();if(!available.length){end('Keine lokale Stimme verfügbar.');return}}
  queue=xs.slice();mode=how;jump(0);
 }
 function prepare(xs,label='Diese Seite anhören'){
  end('');page=xs.slice();start.textContent=label+(page.length?' ('+page.length+')':'');controls();
 }
 function action(label,fn,context){
  const btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent=label;
  btn.dataset.voice='';btn.disabled=!available.length;btn.onclick=fn;
  if(context)btn.setAttribute('aria-label',label+' · '+context);return btn;
 }
 function buttons(box,x){
  const row=document.createElement('div');row.className='actions lesen';
  row.append(action('Begriff anhören',()=>read([x],'wort'),title(x)),action('Mit Erklärung anhören',()=>read([x]),title(x)));
  const halt=document.createElement('button');
  halt.type='button';halt.className='secondary';halt.dataset.readingStop='';
  halt.textContent='Stopp';halt.disabled=!queue.length;
  halt.onclick=()=>end();
  row.append(halt);
  const a=document.createElement('a');a.textContent='Zur Wiedergabe';a.href='#stimme';row.append(a);box.append(row)
 }
 try{
  const prev=localStorage.getItem('lex-tempo');
  if(['0.85','0.75','1','1.15','1.25','1.5'].includes(prev))speed.value=prev;
  $('mitbeispiel').checked=localStorage.getItem('lex-beispiele')!=='nein'
 }catch{}
 $('mitbeispiel').onchange=()=>{
  try{localStorage.setItem('lex-beispiele',$('mitbeispiel').checked?'ja':'nein')}catch{}
  if(queue.length&&mode==='ganz')jump(n)
 };
 start.onclick=()=>read(page);
 back.onclick=()=>jump(n-1);forward.onclick=()=>jump(n+1);
 stop.onclick=()=>{end();bar.focus()};
 pause.onclick=()=>{if(held){held=false;controls();play()}else{held=true;cancel();controls()}};
 speed.onchange=()=>{try{localStorage.setItem('lex-tempo',speed.value)}catch{} if(queue.length&&!held){cancel();play()}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&queue.length){end();e.preventDefault()}});
 window.addEventListener('pagehide',()=>end(''));
 if(supported)synth.addEventListener?.('voiceschanged',voices);
 voices();
 return {read,prepare,buttons,action,lang,end,voices};
})();
