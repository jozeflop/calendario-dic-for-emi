const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||__dirname,core=require(path.join(root,'calendar-core.js')), {gifts,memories}=require(path.join(root,'calendar-data.js'));
for(const [date,expected] of [['2026-12-01T04:59:59Z',0],['2026-12-01T05:00:00Z',1],['2026-12-02T04:59:59Z',1],['2026-12-02T05:00:00Z',2],['2026-12-06T05:00:00Z',6],['2026-12-18T05:00:00Z',18],['2026-12-24T04:59:59Z',23],['2026-12-24T05:00:00Z',24],['2027-01-01T05:00:00Z',24]])assert.equal(core.unlocked(new Date(date)),expected,date);
assert.equal(core.remaining(new Date('2026-12-02T04:59:59Z')),1);assert.equal(core.remaining(new Date('2026-12-02T05:00:00Z')),86400);
assert.equal(core.allowed(24,new Date('2026-12-02T10:00:00Z')),false);assert.equal(core.allowed(4,new Date('2026-12-03T10:00:00Z')),false);assert.equal(core.allowed(4,new Date('2026-12-04T05:00:00Z')),true);
assert.equal(gifts.length,24);assert.equal(new Set(gifts.map(g=>g.day)).size,24);assert.equal(gifts[5].mode,'anniversary');assert.equal(gifts[17].mode,'candle');assert.equal(gifts[23].memory,11);
assert.equal(gifts[3].mode,'stars');assert.equal(gifts[3].memory,19);assert.equal(gifts[3].notes.length,3);assert.ok(gifts[3].letter.includes('Con cariño, Aarón.'));
for(const [value,expected] of [[' ZAMBA ',true],['zamba!',true],['luna',false],['',false]])assert.equal(core.accepts(value,gifts[1].quiz.answers),expected);
assert.equal(core.accepts('Álbum',gifts[8].quiz.answers),true);assert.equal(core.accepts('un recuerdo',gifts[20].quiz.answers),true);
const badStorage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};assert.deepEqual(core.load(badStorage),core.blank());assert.equal(core.save(badStorage,core.blank()),false);
assert.deepEqual(core.clean({opened:[1,1,25,'2',-1],memories:[11,11,27],solved:[2],completed:[]}).opened,[1]);
const used=new Set();for(const x of gifts){if(x.image)assert.ok(fs.existsSync(path.join(root,'assets/products',x.image)),x.image);for(const id of [x.memory,...(x.photos||[])]){assert.ok(memories[id]);used.add(id);assert.ok(fs.existsSync(path.join(root,'assets/memories',`memory-${String(id).padStart(2,'0')}.jpg`)),`photo ${id}`);}if(x.video)assert.ok(fs.existsSync(path.join(root,'assets/memories',x.video)));}assert.equal(used.size,26);
for(const file of ['app.js','calendar-core.js','calendar-data.js','sweaters.js'])new vm.Script(fs.readFileSync(path.join(root,file),'utf8'),{filename:file});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.ok(!html.includes('__ADVENT_PREVIEW_DAY__'));assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes('id="tester-tools"'));const app=fs.readFileSync(path.join(root,'app.js'),'utf8');assert.ok(html.includes('id="tester-day-8"'));
const testerLogic=app.split('\n').filter(line=>line.startsWith('const testerMode=')||line.startsWith('const dayAllowed=')).join('\n');
for(const [hash,search] of [['#tester',''],['',''],['','?tester=1'],['#tester-extra','']]){
 const dayAllowed=vm.runInNewContext(testerLogic+';dayAllowed',{Core:core,location:{hash,search}});
 for(const date of ['2026-12-01T04:59:59Z','2026-12-08T04:59:59Z','2026-12-08T05:00:00Z']){
  const now=new Date(date);
  for(let day=1;day<=24;day++)assert.equal(dayAllowed(day,now),core.allowed(day,now)||(hash==='#tester'&&day===8),hash+' '+search+' '+date+' día '+day);
 }
}
assert.ok(gifts[5].notes.length===7);assert.ok(gifts[5].notes.every(n=>!n.toLowerCase().includes('sonrisa')));assert.ok(fs.existsSync(path.join(root,'assets','anniversary-roses.png')));
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');assert.ok(css.includes('-webkit-touch-callout:none'));assert.ok(css.includes('user-select:text'));assert.ok(css.includes('prefers-reduced-motion'));
if(fs.existsSync(path.join(root,'dist'))){for(const file of ['index.html','styles.css','app.js','calendar-core.js','calendar-data.js','sweaters.js','sweaters.css','anniversary.css'])assert.equal(fs.readFileSync(path.join(root,file),'utf8'),fs.readFileSync(path.join(root,'dist',file),'utf8'),`${file} dist matches`);assert.ok(fs.existsSync(path.join(root,'dist','assets','anniversary-roses.png')));assert.ok(!fs.existsSync(path.join(root,'dist','preview-dia24.cjs')));}
console.log('PASS: fechas Lima y medianoche, 24 sorpresas, preguntas, estado guardado, 26 fotos, video, sintaxis, bloqueo público y archivos de publicación.');

assert.equal(gifts[2].mode,'sweaters');assert.equal(core.unlocked(new Date('2026-12-03T04:59:59Z')),2);assert.equal(core.unlocked(new Date('2026-12-03T05:00:00Z')),3);for(const f of ['white.png','black.png'])assert.ok(fs.statSync(path.join(root,'assets/sweaters',f)).size>1000);console.log('PASS: día 3, fotos de prendas y medianoche de diciembre 3.');
