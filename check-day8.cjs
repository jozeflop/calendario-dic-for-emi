const fs=require('fs'),vm=require('vm'),assert=require('assert');
const app=fs.readFileSync(__dirname+'/app.js','utf8');
const core=require('./calendar-core.js');
const data=require('./calendar-data.js');
function node(){return {hidden:false,disabled:false,attributes:{},classList:{add(){},remove(){},contains(){return false;}},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},focus(){}};}
function context(tester){
 const nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
 const c=vm.createContext({CalendarCore:core,...data,document:{getElementById:get},globalThis:null,__LOCAL_DAY8_TESTER__:tester,localStorage:{getItem(){throw Error('Must not read tester storage');}},Date,Intl,Math,console,setTimeout,clearTimeout});
 c.globalThis=c;
 const source=app.slice(0,app.indexOf("$('close').addEventListener"))+app.slice(app.indexOf('function showDay8Secret'));
 vm.runInContext(source,c);
 vm.runInContext("var completions=[];remember=()=>{};complete=d=>completions.push(d);celebrate=()=>{};chime=()=>{};memoryFigure=()=>'<figure>Foto nueva</figure>';",c);
 return {c,get};
}
for(const tester of [false,true]){
 const {c}=context(tester);
 assert.equal(vm.runInContext("dayAllowed(8,new Date('2026-12-07T18:00:00-05:00'))",c),false);
 assert.equal(vm.runInContext("dayAllowed(8,new Date('2026-12-08T00:00:00-05:00'))",c),true);
 assert.equal(vm.runInContext("dayAllowed(9,new Date('2026-12-07T18:00:00-05:00'))",c),false);
}
for(const answer of ['big cola','Big Cola','  BIG   COLA  ']){
 const {c,get}=context(true);const zone=node();c.zone=zone;
 vm.runInContext('showDay8Secret(gifts[7],zone)',c);
 assert(zone.innerHTML.includes('¿Cuál es nuestra gaseosa favorita?'));
 assert(!zone.innerHTML.includes('Crocs nuevas'));
 get('day8-secret-open').onclick();
 assert.equal(get('day8-question').hidden,false);
 assert(!zone.innerHTML.includes('KR de piña'));
 for(const wrong of ['', 'KR de piña','cola']){get('day8-answer').value=wrong;get('day8-answer-form').onsubmit({preventDefault(){}});assert.equal(vm.runInContext('completions.length',c),0);assert(!get('day8-prize').innerHTML);}
 get('day8-answer').value=answer;get('day8-answer-form').onsubmit({preventDefault(){}});
 assert(get('day8-prize').innerHTML.includes('Crocs nuevas'));
 for(const photo of ['crocs-emi.png','crocs-aaron.png']){assert(get('day8-prize').innerHTML.includes(photo));assert(fs.statSync(__dirname+'/assets/products/'+photo).size>1000);}
 assert.equal(vm.runInContext('completions.join()',c),'8');
 assert(get('day8-answer').disabled);assert(get('day8-answer-submit').disabled);
 get('day8-answer-form').onsubmit({preventDefault(){}});assert.equal(vm.runInContext('completions.length',c),1);
}
{
 const {c}=context(true);let cards=[];const area=node();
 Object.defineProperty(area,'innerHTML',{set(html){cards=[...html.matchAll(/data-card="(\d+)"[\s\S]*?memory-(\d+)\.jpg/g)].map(m=>{const b=node(),classes=new Set();b.dataset={card:m[1]};b.photo=m[2];b.classList={add(v){classes.add(v);},remove(v){classes.delete(v);},contains(v){return classes.has(v);}};return b;});}});
 area.querySelectorAll=()=>cards;c.area=area;c.zone=node();
 vm.runInContext('var secretCalls=0;showDay8Secret=()=>secretCalls++;setupMatch(gifts[7],area,zone);',c);
 assert.equal(cards.length,8);const ids=[...new Set(cards.map(b=>b.photo))];
 ids.forEach((id,i)=>{const pair=cards.filter(b=>b.photo===id);pair[0].onclick();pair[1].onclick();assert.equal(vm.runInContext('secretCalls',c),i===3?1:0);});
}
assert(core.clean({memories:[27]}).memories.includes(27));
assert(fs.statSync(__dirname+'/assets/memories/memory-27.jpg').size>1000);
console.log('PASS: four pairs required; only typed Big Cola accepted; empty/wrong answers rejected; both real Crocs photos; normal calendar date gate; no tester bypass.');
