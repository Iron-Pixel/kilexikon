import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const expected = JSON.parse(readFileSync(new URL('./suchqualitaet.json', import.meta.url), 'utf8'));
const root = resolve(process.env.LEX_BUILD || 'public');
const asset = file => readFileSync(resolve(root, 'edition', file), 'utf8');
const js = asset('suche.js');
const slice = (a,b) => {
  const start = js.indexOf(a), end = js.indexOf(b,start+1);
  assert.ok(start >= 0 && end > start, 'Suchlogik geändert. Test auf neue Funktionsgrenzen anpassen.');
  return js.slice(start,end);
};
// Die produktive Suche und Kartenansicht ausführen. Kleine Testelemente ersetzen die Browseroberfläche.
class Element {
  children = [];
  textContent = '';
  classList = { add: name => { this.className += ' '+name; } };
  append(...items) { for(const child of items){ child.parentElement=this; this.children.push(child); } }
  prepend(t) { this.textContent=t+this.textContent; }
  replaceChildren() { this.children=[]; }
  querySelector(name) { return name==='small'?this.children[0]:this.children[1]; }
  before() {}
  after() {}
  setAttribute() {}
}
function setup(file,mode) {
  const nodes = new Map();
  const $ = id => { if(!nodes.has(id)) nodes.set(id,new Element()); return nodes.get(id); };
  const ctx=vm.createContext({window:{}, $, document:{createElement:()=>new Element()},
    area:{value:mode}, industry:{value:''}, directory:{tasks:{}}, group:{}, hint:{hidden:true},
    bar:new Element(), more:new Element(), suggestion(){},pageChoice(){} });
  vm.runInContext(asset(file),ctx);
  const search = slice('const fold=', 'const directory')+slice('function searchTerm(', 'function oneEdit(')
    +slice('function find(', 'let urls=')+slice('function render(', 'function save(');
  vm.runInContext(search+
    'const urls=window.LEX_URLS,list=makeList(window.LEX); let hits=[],query="",page=1,letter="",expanded=false;'+
    'function run(term){query=term;page=1;hits=find(term,area.value);render();return hits;}',ctx);
  return {ctx, $};
}

for (const [file,mode] of [['lexikon.js','Alle Bereiche'],['auszug.js','Top']]) {
  test(mode+' – Suchziel, Textbeleg und sichtbare Einordnung',()=>{
    const {ctx,$}=setup(file,mode);
    assert.equal(expected.cases.length,96);
    assert.equal(new Set(expected.cases.map(x=>x.term)).size,96);
    for(const c of expected.cases) {
      const hits=ctx.run(c.term);
      assert.equal(hits[0]?.x.id,c.id,c.term+' – falsches Ziel');
      const card=$('#results').children[0];
      assert.equal(card.href,ctx.window.LEX_URLS[c.id],c.term);
      const label=card.children[0].textContent;
      const direct=c.category==='Direkter Treffer';
      assert.equal(hits[0].score===0,direct,c.term+' – falsche Priorität');
      assert.equal(card.className.includes('direct-answer'),direct && mode==='Alle Bereiche',c.term);
      assert.equal(label.includes('Direkter Treffer'),direct && mode==='Alle Bereiche',c.term);
      if(!direct) assert.ok(label.includes(c.category),c.term+' – '+label);
      const text=card.children[2].textContent;
      assert.equal(text,hits[0].x.text,c.term);
      if(c.evidence) {
        const path=decodeURIComponent(card.href).replace(/^\//,'');
        let source;
        if(process.env.LEX_BUILD) source=readFileSync(resolve(root,path,'index.html'),'utf8');
        else {
          const routes=JSON.parse(readFileSync('src/edition/routen.json','utf8'));
          source=readFileSync(resolve('src/edition',routes[path.replace(/\/$/,'')]),'utf8');
        }
        const article=source.split('<article')[1].split('</article>')[0].split('<details class="sources">')[0];
        assert.ok(article.toLowerCase().includes(c.evidence.toLowerCase()),c.term+' – Textbeleg fehlt');
      }
    }
  });
}
test('Weitere Ziele und Schreibweisen',()=>{
  const {ctx}=setup('lexikon.js','Alle Bereiche');
  for(const [term,id] of expected.other) assert.equal(ctx.run(term)[0]?.x.id,id,term);
  for(const term of ['ClickUp','Personio','Workday','RelationFlow']) {
    const hit=ctx.run('Was ist '+term+'?')[0];
    assert.equal(hit.score,2,term);
  }
});

test('A–Z – direkte Suchnamen führen zum belegten Begriff',()=>{
  const {ctx,$}=setup('lexikon.js','Alle Bereiche');
  const routes=JSON.parse(readFileSync('src/edition/routen.json','utf8'));
  assert.ok(expected.directAZ.length >= 21);
  for(const [term,id] of expected.directAZ) {
    const hit=ctx.run(term)[0];
    assert.equal(hit?.x.id,id,term);
    assert.equal(hit.score,0,term);
    const card=$('#results').children[0];
    assert.equal(card.href,ctx.window.LEX_URLS[id],term);
    assert.ok(card.children[0].textContent.includes('Direkter Treffer'),term);
    const path=decodeURIComponent(card.href).replace(/^\//,'').replace(/\/$/,'');
    const page=readFileSync(process.env.LEX_BUILD ? resolve(root,path,'index.html') : resolve('src/edition',routes[path]),'utf8');
    const article=page.split('<article')[1].split('</article>')[0];
    assert.ok(article.includes(term) && article.includes(hit.x.text),term);
  }
});

test('Suchwege – Reihenfolge, sichtbare Bedeutung, Ziel und Beleg',()=>{
  const routes=JSON.parse(readFileSync('src/edition/routen.json','utf8'));
  const {ctx,$}=setup('lexikon.js','Alle Bereiche');
  for(const [term,entries] of expected.searchRoutes) {
    const hits=ctx.run(term);
    for(const [id,score,proof] of entries) {
      const n=hits.findIndex(h=>h.x.id===id);
      const note=term+' → '+id;
      assert.ok(n>=0 && n<25,note);
      if(id===entries[0][0] && score===0) assert.equal(n,0,note);
      assert.equal(hits[n].score,score,note);
      const card=$('#results').children[n];
      assert.equal(card.href,ctx.window.LEX_URLS[id],note);
      if(expected.visibleMeanings.includes(term)||n===0) {
        assert.ok(!card.hidden,note);
        const label=score===0?'Direkter Treffer':score===0.5?'Im Artikel erklärt':'Verwandtes Thema';
        assert.ok(card.children[0].textContent.includes(label),note);
      }
      const path=decodeURIComponent(card.href).slice(1,-1);
      const page=readFileSync(process.env.LEX_BUILD ? resolve(root,path,'index.html') : resolve('src/edition',routes[path]),'utf8');
      const article=page.split('<article')[1].split('</article>')[0].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
      assert.ok(article.includes(proof),note);
    }
  }
  assert.ok(!ctx.run('Artikel 50').some(h=>h.score===0 && h.x.id==='T548.html'));
});
