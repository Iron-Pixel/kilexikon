import info from './lesehilfe.json';

const kurz: Record<string,string> = info.deutsch;
const titel: Record<string,string> = info.titel;
const recht: Record<string,string> = info.act;
const esc = (t:string) => t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const name = (t:string) => Object.hasOwn(titel,t) ? titel[t] : t;
// Gleiche Titel können unterschiedliche Artikel bezeichnen.
const jeArtikel: Record<string,string> = info.jeArtikel;
export const bedeutung = (t:string,id?:string) =>
  id && Object.hasOwn(jeArtikel,id) ? jeArtikel[id] : Object.hasOwn(kurz,t) ? kurz[t] : '';
export const verordnung = '<a href="/begriff/ki-verordnung/">AI Act (EU-KI-Verordnung)</a>';
const small = (t:string) => '<p class="de-hilfe" lang="de" style="font-size:1.04rem;line-height:1.45;font-weight:600;margin:0.35em 0 0.7em">'+esc(t)+'</p>';
const suchdaten=JSON.stringify({deutsch:kurz,jeArtikel,titel,deep:info.erklaerung}).replaceAll('<','\\u003c');

export function deutsch(s:string,file:string){
  if(file==='suche.txt'){
    return s.replace('id="br-data">{',()=>'id="br-data">{"lesehilfe":'+suchdaten+',')
      .replace('<div id="results"', '<p id="act-quer" hidden>Auch unter A · '+verordnung+' · ebenfalls unter E</p><div id="results"');
  }
  if(file.startsWith('az-')){
    if(file==='az-A.txt'){
      s=s.replace('<a href="/begriff/ai-agent/"', '<a href="/begriff/ki-verordnung/" class="">AI Act (EU-KI-Verordnung) <span class="dm-auswahl gold">Top 100</span></a><a href="/begriff/ai-agent/"');
    }
    return s.replace(/(<a href="\/begriff\/[^"]+" class="">)([^<]+)(?=<span|<\/a>)/g,(a,start,t)=>{
      const label=name(t.trim());
      return label===t.trim() ? a : start+esc(label)+(t.endsWith(' ')?' ':'');
    });
  }
  if(file==='ai-act-lexikon.txt'){
    return s.replace('<h1>AI Act Lexikon</h1>','<h1>AI Act (EU-KI-Verordnung)</h1>')
      .replace(/(<h3>)([^]*?)(<\/h3>)(\s*<p class="act-en" lang="en">[^]*?<\/p>)/g,(a,start,txt,end,en)=>{
        const key=txt.replace(/<span.*?<\/span>/g,'').trim();
        if(!Object.hasOwn(recht,key))return a;
        return start+txt+end+small(recht[key])+(key==='KI-Servicestelle (RTR)'?'':en);
      });
  }
  if(s.includes('class="entry br-item"')){
    s=s.replaceAll('href="/begriff/t5-text-to-text-transfer-transformer/"','href="/begriff/agent-skills/"');
    s=s.replace(/(<a class="entry br-item"[^>]*><h3>)(.*?)(<\/h3>)/g,(_a,start,txt,end)=>{
      const word=txt.replace(/<span.*?<\/span>/g,'').replace(/→\s*$/,'').trim();
      const de=bedeutung(word);
      return start+txt.replace(word,name(word))+end+(de?small(de):'');
    });
    return s.replace(/<h1>([^<]+)<\/h1>/,(all,t)=>all+(bedeutung(t)?small(bedeutung(t)):''));
  }
  if(!s.includes('<article class="paper"'))return s;
  const word=s.match(/<h1>([^<]+)<\/h1>/)?.[1];
  if(!word || !bedeutung(word))return s;
  if(word==='Deep Research'){
    s=s.replaceAll(info.alt,info.erklaerung).replaceAll(info.beispielAlt,info.beispiel);
  }
  if(name(word)!==word){
    s=s.replace('<h1>'+word+'</h1>','<h1>'+name(word)+'</h1>')
       .replace('<title>'+word+' ', '<title>'+name(word)+' ')
       .replace('　/　'+word+'</div>','　/　'+name(word)+'</div>');
  }
  const cross=word==='EU-KI-Verordnung'
    ? '<p class="de-quer"><a href="/a-z/a/">A · AI Act (EU-KI-Verordnung)</a> · <a href="/a-z/e/">E · EU-KI-Verordnung (AI Act)</a></p>' : '';
  const id=s.match(/<article class="paper" id="([^"]+)"/)?.[1];
  return s.replace('<p class="lead">',()=>small(bedeutung(word,id))+'<p class="lead">')
    .replace('<details class="sources">',()=>cross+'<details class="sources">');
}
