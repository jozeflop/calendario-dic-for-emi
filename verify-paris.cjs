/* Pruebas de comportamiento sin navegador: no modifican la fecha pública. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Core = require('./calendar-core.js');
const { gifts, memories } = require('./calendar-data.js');
const gift = gifts[4];
assert.equal(gift.mode, 'paris');
assert.equal(gift.parisQuestion, '¿Cuál es el idioma del amor?');
for (const answer of ['frances', 'francés', ' FRANCÉS ', 'Frances!']) assert.ok(Core.accepts(answer, gift.parisAnswers), answer);
for (const answer of ['', 'ingles', 'francesa', 'francés extra']) assert.ok(!Core.accepts(answer, gift.parisAnswers), answer);
assert.equal(Core.allowed(5, new Date('2026-12-05T04:59:59Z')), false);
assert.equal(Core.allowed(5, new Date('2026-12-05T05:00:00Z')), true);

function harness({ reduced = false, noCanvas = false, imageReady = true } = {}) {
  const timers = new Map(), frames = new Map(), observers = [];
  let next = 1, root, panel, scratch, picture, canvas, remembered = 0, completed = 0;
  const draw = { setTransform(){}, clearRect(){}, beginPath(){}, arc(){}, fill(){}, moveTo(){}, lineTo(){}, stroke(){}, fillRect(){}, strokeRect(){}, fillText(){}, createLinearGradient(){ return { addColorStop(){} }; } };
  class Element {
    constructor() { this.dataset = {}; this.hidden = false; this.value = ''; this.disabled = false; this.attributes = {}; this.classes = new Set(); this.classList = { add: value => this.classes.add(value) }; this.children = {}; }
    querySelector(selector) { assert.ok(this.children[selector], 'Unexpected selector: '+selector); return this.children[selector]; }
    setAttribute(k,v){ this.attributes[k]=v; } removeAttribute(k){ delete this.attributes[k]; }
    focus(){} scrollIntoView(){} setPointerCapture(){}
    getBoundingClientRect(){ return { width:320, height:240, left:0, top:0 }; }
    getContext(){ return noCanvas ? null : draw; }
    set innerHTML(html) {
      this.html = html;
      if (html.includes('class="paris-scratch"')) {
        scratch = new Element(); picture = new Element(); canvas = new Element();
        picture.complete=imageReady; picture.naturalWidth=imageReady ? 1400 : 0;
        picture.setAttribute('aria-hidden','true');
        scratch.children={'img':picture,'canvas':canvas};
        this.children={'.paris-scratch':scratch,'.paris-reveal':new Element(),'.paris-scratch-help':new Element(),'.paris-letter':new Element(),'.paris-replay':new Element(),'#paris-memory-title':new Element()};
        this.children['.paris-letter'].hidden=true;
      }
    }
  }
  const context = {
    window:{}, Core, gifts, memories, state:Core.blank(), cleanup:[], devicePixelRatio:2,
    esc:s=>String(s), memoryPath:id=>'assets/memories/memory-'+String(id).padStart(2,'0')+'.jpg',
    save(){}, chime(){}, remember(){remembered++;}, complete(){completed++;},
    matchMedia:q=>({matches:q.includes('reduced-motion')&&reduced}),
    setTimeout(fn,ms){const id=next++;timers.set(id,{fn,ms});return id;}, clearTimeout:id=>timers.delete(id),
    requestAnimationFrame(fn){const id=next++;frames.set(id,fn);return id;}, cancelAnimationFrame:id=>frames.delete(id),
    ResizeObserver:class {constructor(fn){this.fn=fn;this.active=true;observers.push(this);}observe(){}disconnect(){this.active=false;}},
    document:{querySelector(){return root;}},
    openModal(){
      context.cleanup.splice(0).forEach(fn=>fn());
      root=new Element();panel=new Element();const scene=new Element();scene.children.canvas=new Element();
      root.children={'.paris-scene':scene,'#paris-panel':panel};
      for(const key of ['#paris-answer-form','#paris-answer','#paris-feedback','#paris-hint-button','#paris-hint','#paris-skip','#paris-celebrating','#paris-status']) root.children[key]=new Element();
      root.children['#paris-hint'].hidden=true;
    }
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'paris.js'),'utf8'),context);
  context.window.renderParis(gift,null);
  return {
    context, timers, frames, observers,
    get root(){return root;},get panel(){return panel;},get scratch(){return scratch;},get image(){return picture;},get canvas(){return canvas;},
    get remembered(){return remembered;},get completed(){return completed;},
    answer(value){root.children['#paris-answer'].value=value;root.children['#paris-answer-form'].onsubmit({preventDefault(){}});},
    finishFireworks(){const pending=[...timers.values()];timers.clear();pending.forEach(timer=>timer.fn());},
    close(){context.cleanup.splice(0).forEach(fn=>fn());}
  };
}

const h=harness();
h.answer('ingles');assert.equal(h.timers.size,0);assert.equal(h.context.state.solved.length,0);assert.equal(h.completed,0);
h.root.children['#paris-hint-button'].onclick();assert.equal(h.root.children['#paris-hint'].hidden,false);
h.answer(' FRANCÉS ');assert.equal(h.root.dataset.phase,'fireworks');assert.equal(h.context.state.solved[0],5);assert.equal(h.completed,0);
assert.equal([...h.timers.values()][0].ms,6200);
h.answer('frances');assert.equal(h.context.state.solved.length,1);assert.equal(h.timers.size,1);
h.finishFireworks();assert.equal(h.root.dataset.phase,'scratch');assert.equal(h.completed,0);assert.equal(h.frames.size,0);
// Raspar la superficie realmente alcanza el umbral, sin llamar directamente al revelado.
for(let y=20;y<240&&h.completed===0;y+=30){
  h.canvas.onpointerdown({pointerId:1,pointerType:'touch',button:0,clientX:10,clientY:y,preventDefault(){}});
  h.canvas.onpointermove({pointerId:1,clientX:310,clientY:y,preventDefault(){}});
  h.canvas.onpointerup({pointerId:1});
}
assert.equal(h.completed,1);assert.equal(h.remembered,1);assert.equal(h.panel.children['.paris-letter'].hidden,false);
h.panel.children['.paris-reveal'].onclick();assert.equal(h.completed,1);
h.panel.children['.paris-replay'].onclick();assert.equal(h.context.state.solved.length,1);h.close();
assert.ok(h.observers.every(o=>!o.active));assert.equal(h.timers.size,0);

const early=harness();early.answer('frances');const stale=[...early.timers.values()][0].fn;early.close();stale();
assert.equal(early.completed,0);assert.equal(early.root.dataset.phase,'fireworks');assert.equal(early.timers.size,0);assert.equal(early.frames.size,0);

const reduced=harness({reduced:true});reduced.answer('francés');assert.equal(reduced.frames.size,0);assert.equal([...reduced.timers.values()][0].ms,1200);
reduced.finishFireworks();reduced.panel.children['.paris-reveal'].onclick();assert.equal(reduced.completed,1);reduced.close();

const fallback=harness({noCanvas:true,imageReady:false});fallback.answer('frances');fallback.finishFireworks();
fallback.panel.children['.paris-reveal'].onclick();assert.equal(fallback.completed,0);
fallback.image.onload();fallback.panel.children['.paris-reveal'].onclick();assert.equal(fallback.completed,1);fallback.close();

const skipped=harness();skipped.answer('frances');skipped.root.children['#paris-skip'].onclick();
assert.equal(skipped.root.dataset.phase,'scratch');assert.equal(skipped.timers.size,0);assert.equal(skipped.frames.size,0);skipped.close();

for(const name of ['paris.js','paris.css','assets/paris/dinner-paris.png']) assert.deepEqual(fs.readFileSync(path.join(__dirname,name)),fs.readFileSync(path.join(__dirname,'dist',name)),name+' matches dist');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');assert.ok(html.includes('src="paris.js"'));assert.ok(html.includes('href="paris.css"'));
assert.ok(fs.readFileSync(path.join(__dirname,'app.js'),'utf8').includes("if(x.mode==='paris'){renderParis(x,button);return;}"));
console.log('PASS París: respuestas, bloqueo hasta medianoche Lima, error/reintento, fuegos, rascado, alternativa accesible, carga de foto, cierre, repetición, movimiento reducido y dist.');
