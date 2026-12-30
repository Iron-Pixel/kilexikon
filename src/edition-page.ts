import topLesetexte from './top100-lesetexte.json';
import { deutsch } from './lesehilfe';
import { partnerLinks } from './partner';
import { readFileSync } from 'node:fs';
import hundred from './hundred.json';

const mainNav = '<nav class="navlinks" aria-label="Lexikon"><a href="/suche/">A–Z</a><a href="/suche/?bereich=Schnellstart" data-start title="100 KI-Begriffe zum Mitreden" aria-label="Top 100 KI-Begriffe zum Mitreden">Top 100</a><a href="/suche/?bereich=Top" data-top title="Top 600 KI-Begriffe" aria-label="Top 600 KI-Begriffe">Top 600</a><a href="/ai-act-lexikon/">AI Act Lexikon</a><a href="/fachjargon/" aria-label="Berufe und Fachjargon">Berufe<span class="nav-long"> &amp; Fachjargon</span></a><a href="/kurs/">KI-Kurs</a><a href="/buecher/">Bücher</a><a href="https://www.caie.at/de/ki-woche" class="br-news" title="Wöchentliche KI-Nachrichten von CAIE" aria-label="KI-News der Woche bei CAIE, öffnet in neuem Tab" target="_blank" rel="noopener noreferrer">KI-News der Woche ↗</a></nav>';
const selected = new Set(hundred);
export function edition(file:string) {
  let s=readFileSync('src/edition/'+file,'utf8');
  if(file==='fachjargon.txt'||file.startsWith('fach-')){
    const overview=file==='fachjargon.txt';
    const end=overview?'</article></section>':'</header>';
    const note=overview
      ? 'Die 36 Arbeitsbereiche, Begriffe und Tools sind eine redaktionelle Auswahl zur Orientierung. Sie decken nicht alle Berufe und Anwendungen ab. Die Nennung eines Tools ist keine Kaufempfehlung.'
      : 'Die Begriffe und Beispiele bieten einen Einstieg in diesen Arbeitsbereich. Die redaktionelle Auswahl erhebt keinen Anspruch auf Vollständigkeit.';
    s=s.replace(end,'<p class="selection-note"><strong>Zur Auswahl</strong> · '+note+'</p>'+end)
      .replace(/(<h2>Top 10 Tools<\/h2><p>.*?)<\/p>/,'$1 Die Nennung eines Tools ist keine Kaufempfehlung. Funktionen und Preise können sich ändern.</p>');
  }
  if(file==='suche.txt'){
    const cards=JSON.stringify(topLesetexte).replaceAll('<','\\u003c');
    s=s.replace('id="br-data">{',()=> 'id="br-data">{"lesetexte":'+cards+',')
      .replace('Alle 100 Begriffe','Top 100 und Skills')
      .replace('</head>', '<style>.lesekarte{grid-column:1/-1;min-width:0;margin:0 auto 1.4rem;padding:clamp(1rem,3vw,2rem);width:100%;max-width:51rem;box-sizing:border-box;border:1px solid currentColor;border-radius:14px;overflow-wrap:anywhere}.lesekarte h3{margin:.4em 0;font-size:1.55rem}.lesekarte p,.lesekarte a,.lesekarte summary{font-size:1.08rem;line-height:1.62}.lesekarte .praxis{padding-left:1rem;border-left:4px solid currentColor}.lesekarte summary{cursor:pointer}.lesekarte a{text-decoration:underline;color:inherit}.lesekarte details{margin-top:1rem}#results:has(.lesekarte){display:block}#ai-auftakt .lesekarte{border:none;margin:0 auto;padding:0}</style></head>');

    // Beide Auswahlen beginnen mit AI. Erklärung und Beispiel kommen direkt aus dem Eintrag unter K.
    const ki=readFileSync('src/edition/wort-29-kunstliche-intelligenz.txt','utf8');
    const lead=ki.match(/<p class="lead">([^<]+)<\/p>/)?.[1];
    const example=ki.match(/<div class="example"><h2>[^<]+<\/h2><p>([^<]+)<\/p>/)?.[1];
    if(!lead || !example || !ki.includes('<h1>Künstliche Intelligenz</h1>')) throw Error('AI-Auftakt: KI-Artikel prüfen');
    const full='<div hidden id="ai-erklaerung"><p style="margin-top:.7em">'+lead+'</p>'
      +'<p style="margin-top:.7em"><strong>Beispiel</strong><br>'+example+'</p></div>';
    s=s.replace(/<aside hidden id="ai-auftakt"[^]*?(?=<\/aside>)/, intro=>intro+full);
  }
  if(file==='auswahl.txt'){
    s=s.replace('</h1>','</h1><p class="selection-note">Die Top 100 und Top 600 sind eine redaktionelle Auswahl zur Orientierung. Sie erheben keinen Anspruch auf Vollständigkeit und sind keine wissenschaftlich ermittelte Rangliste.</p>');
  }
  s=s.replace(/<nav class="navlinks"[^>]*>.*?<\/nav>/s, original=>{
    const current=original.match(/aria-current="page" href="([^"]+)"/)?.[1];
    return current?mainNav.replace('href="'+current+'"','aria-current="page" href="'+current+'"'):mainNav;
  }).replace('<a href="/ueber-den-autor/">David Mirga</a>','<a href="/ueber-den-autor/">Über den Autor</a><a href="/einstieg/">Erste Schritte</a><a href="/auswahl/">Was bedeuten Top 100 und Top 600?</a>');
  if(file.startsWith('az-')){
    const letter=file.slice(3,-4);
    const label=letter==='0'?'mit Zahlen':'mit '+letter;
    s=s.replace(/<title>.*?<\/title>/,'<title>KI-Begriffe '+label+' · KI-Lexikon</title>')
       .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="KI-Begriffe '+label+' von A bis Z nachschlagen. Die Markierungen zeigen, welche Begriffe zu den Top 100 und Top 600 gehören.">');
    s=s.replace(/<a href="([^"]+)" class="">([^<]*)<span class="dm-auswahl">Top 600<\/span>/g,(all,href,label)=>selected.has(href)?'<a href="'+href+'" class="">'+label+'<span class="dm-auswahl gold">Top 100</span>':all);
  }
  if(s.includes('<article class="paper"') && s.includes('<span class="dm-auswahl">Top 600</span>')){
    const canonical=s.match(/rel="canonical" href="https:\/\/kilexikon.com([^"]+)"/)?.[1]||'';
    const gold=selected.has(canonical), rank=gold?'100':'600';
    const copy=gold?'Eines der 100 wichtigsten Wörter für den Einstieg. Es gehört auch zu den Top 600.':'Zu diesem Begriff findest du auch ein Beispiel und eine Quelle.';
    const badge='<details class="rank'+(gold?' gold':'')+'"><summary aria-label="Top '+rank+' – Auswahl erklären"><span>Top '+rank+'</span><span class="rank-info" aria-hidden="true">i</span></summary><div class="rank-pop"><strong>'+(gold?'Top 100 zum Mitreden':'Top 600 zum Vertiefen')+'</strong><p>'+copy+'</p><a href="/auswahl/#top-'+rank+'">Was bedeuten Top 100 und Top 600? →</a></div></details>';
    s=s.replace('<span class="dm-auswahl">Top 600</span>','').replace(/<h1>.*?<\/h1>/s,title=>'<div class="term-head">'+title+badge+'</div>').replace('</body>','<script src="/edition/auswahl.js"></script></body>');
  }
  if(file.startsWith('wort-')||file.startsWith('ki-2027-')){
    const canonical=s.match(/rel="canonical" href="([^"]+)"/)?.[1];
    if(canonical)s=s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/,(_,body)=>{
      const obj=JSON.parse(body);
      obj.url=canonical; obj.inLanguage='de';
      obj.inDefinedTermSet={...obj.inDefinedTermSet,url:'https://kilexikon.com/'};
      return '<script type="application/ld+json">'+JSON.stringify(obj).replace(/</g,'\\u003c')+'</script>';
    });
  }
  s=s.replaceAll('/suche/?bereich=Schnellstart"', '/top-100/"').replaceAll('/suche/?bereich=Top"', '/top-600/"');
  return deutsch(s,file).replace('<div class="dm-end" role="contentinfo">', match=>match+partnerLinks).replace('</head>', '<link rel="stylesheet" href="/edition/klassisch.css"><script src="/edition/klassisch.js"></script><link rel="stylesheet" href="/edition/einstieg.css"><script defer src="/edition/merkliste.js"></script></head>').replace('>Werkzeuge</a>', '>Die Top KI-Tools 2026</a><button type="button" data-layout-toggle hidden>Klassische Ansicht 2025</button>').replace('>ISO 42001 Trainer</a>', '>Englisch üben · ISO 42001</a>')
}
