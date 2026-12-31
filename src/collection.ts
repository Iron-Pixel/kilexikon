import { name, bedeutung, verordnung } from './lesehilfe';
import { readFileSync } from 'node:fs';
import { edition } from './edition-page';

type Term = {id:string,titel:string,start:boolean};
const top100Order = new Intl.Collator('de', { sensitivity: 'base', ignorePunctuation: true });
const source=readFileSync('public/edition/auszug.js','utf8');
const [items,links]=source.replaceAll('\r\n','\n').split(';\nwindow.LEX_URLS=');
const entries:Term[]=JSON.parse(items.slice('window.LEX='.length));
const urls:Record<string,string>=JSON.parse(links.trim().replace(/;$/, ''));
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function collection(path:'top-100'|'top-600'){
  const basic=path==='top-100';
  const size=basic?100:600;
  const mode=basic?'Schnellstart':'Top';
  const title='Top '+size+' KI-Begriffe';
  const description=basic
    ? 'Die wichtigsten KI-Begriffe zum Mitreden und Verstehen. 100 Begriffe und der Zusatz Skills mit Erklärungen und Beispielen.'
    : '600 KI-Begriffe für Alltag und Beruf, alphabetisch geordnet. Die Auswahl enthält die Top 100 und 500 weitere Begriffe mit Beispielen und Quellen.';
  const terms=entries.filter(x=>!basic||x.start).sort((a,b)=>basic?top100Order.compare(a.titel,b.titel):
    Number(/^[0-9]/.test(a.titel))-Number(/^[0-9]/.test(b.titel)) || a.titel.localeCompare(b.titel,'de'));
  if(terms.length!==size || new Set(terms.map(x=>urls[x.id])).size!==size) throw Error(path);
  if(basic){
    const skill=entries.find(x=>urls[x.id]==='/begriff/agent-skills/');
    if(!skill)throw Error('Ziel für Skills fehlt');
    terms.push({...skill,titel:'Skills'});
    terms.sort((a,b)=>top100Order.compare(a.titel,b.titel));
  }
  const list=terms.map(x=>'<li><a href="'+escape(urls[x.id])+'">'+escape(name(x.titel))+'</a>'+(bedeutung(x.titel,x.id)?' · '+escape(bedeutung(x.titel,x.id)):'')+'</li>').join('');
  const register='<details id="top-register"><summary>Alle '+size+' Begriffe'+(basic?' und Skills':'')+' als Liste</summary><p>Unter A auch '+verordnung+'.</p><ul>'+list+'</ul></details>';
  return edition('suche.txt')
    .replace('<title>Suche im Lexikon','<title>'+title)
    .replace('content="Suche im Lexikon"', 'content="'+description+'"')
    .replace('<meta name="robots" content="noindex,follow">','')
    .replace('https://kilexikon.com/suche/', 'https://kilexikon.com/'+path+'/')
    .replace('class="searchpage"', 'class="searchpage" data-collection="'+mode+'"')
    .replace('<option value="'+mode+'"','<option selected value="'+mode+'"')
    .replace('<h1>Begriffe nachschlagen</h1>', '<h1>'+title+'</h1>')
    .replace(/<p id="guide">.*?<\/p>/,'<p id="guide">'+description+'</p>')
    .replace(/<p id="guide">.*?<\/p>/, guide => guide+'<p><a href="/vokabeltest/?stapel='+path+'">'+title.replace(' KI-Begriffe','')+': Vokabeln lernen</a></p>')
    .replace('<aside hidden id="ai-auftakt"', '<aside id="ai-auftakt"')
    .replace('<div hidden id="ai-erklaerung"', '<div id="ai-erklaerung"')
    .replace('</noscript></section>', '</noscript>'+register+'</section>');
}
