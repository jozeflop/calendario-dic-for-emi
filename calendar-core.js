(function(root){
  'use strict';
  const YEAR=2026, ZONE='America/Lima', KEY='diciembre-magia-2026-v1';
  function localParts(now=new Date()) {return Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:ZONE,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));}
  function unlocked(now=new Date()){const p=localParts(now);if(p.year<YEAR||(p.year===YEAR&&p.month<12))return 0;if(p.year>YEAR)return 24;return Math.min(24,p.day);}
  function remaining(now=new Date()){const p=localParts(now);if(unlocked(now)>=24)return 0;if(p.year<YEAR||p.month<12)return Math.max(0,Math.ceil((Date.parse('2026-12-01T00:00:00-05:00')-now)/1000));return 86400-(p.hour*3600+p.minute*60+p.second);}
  function normalize(value){return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[¿?¡!.,]/g,'').replace(/\s+/g,' ');}
  function accepts(value,answers){return answers.some(answer=>normalize(answer)===normalize(value));}
  function blank(){return {opened:[],solved:[],memories:[],completed:[],sound:true};}
  function clean(value){const state=blank();if(!value||typeof value!=='object')return state;for(const key of ['opened','solved','completed'])state[key]=[...new Set((Array.isArray(value[key])?value[key]:[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=24))];state.memories=[...new Set((Array.isArray(value.memories)?value.memories:[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=27))];state.sound=true;return state;}
  function load(storage){try{return clean(JSON.parse(storage.getItem(KEY)));}catch{return blank();}}
  function save(storage,state){try{storage.setItem(KEY,JSON.stringify(clean(state)));return true;}catch{return false;}}
  function allowed(day,now=new Date()){return Number.isInteger(day)&&day>=1&&day<=24&&day<=unlocked(now);}
  const api={YEAR,ZONE,KEY,localParts,unlocked,remaining,normalize,accepts,blank,clean,load,save,allowed};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CalendarCore=api;
})(typeof globalThis==='undefined'?this:globalThis);
