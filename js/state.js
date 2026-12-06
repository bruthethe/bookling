// Game state: a single object S, mutated in place so every module sees the same reference.
import {LINES} from './data.js';
export const KEY='bookling-v1';
export const DEF={coins:0,berries:0,gold:0,crystal:0,pity:0,streak:0,lastDay:'',grace:0,books:0,line:0,level:1,xp:0,hunger:80,last:Date.now(),pages:0,chaps:0,log:[],done:[],remote:true,cfg:{page:1,chap:10,price:5,xp:10,book:50}};

export const S={};

// Log entries are {d:'YYYY-MM-DD', k:'pages'|'chaps'|'', t:'text'}.
// Older saves stored strings like 'dd/mm/yyyy · +30 páginas → 30 moedas'; convert (and translate) them.
const OLD_PT=[
  [/^\+(\d+) páginas → (\d+) moedas/,'+$1 pages → $2 coins'],
  [/^\+(\d+) capítulos de mangá → (\d+) moedas/,'+$1 manga chapters → $2 coins'],
  [/^Terminei um livro → \+(\d+) moedas/,'Finished a book → +$1 coins'],
  [/ e uma berry dourada$/,' and a golden berry'],
  [/ e uma berry cristal$/,' and a crystal berry'],
  [/\(sequência \+(\d+)%\)/,'(streak +$1%)'],
  [/^Linha (\d+) completa$/,'Line $1 complete'],
];
// Anything that comes from outside (backup code, localStorage) is untrusted: rebuild the
// state from DEF's keys only, with every field forced to the right type and range.
const num=(v,d,min,max)=>{v=typeof v==='number'&&isFinite(v)?v:d;return Math.min(max,Math.max(min,v))};
const int=(v,d,min,max)=>Math.floor(num(v,d,min,max));
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const KINDS=['pages','chaps',''];
function sanitize(raw){
  const r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const c=r.cfg&&typeof r.cfg==='object'?r.cfg:{};
  const D=DEF,line=int(r.line,D.line,0,LINES.length-1),maxLv=[20,30,40][LINES[line].length-1];
  const seen=new Set();
  const done=(Array.isArray(r.done)?r.done:[]).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<LINES.length&&!seen.has(i)&&seen.add(i));
  const log=(Array.isArray(r.log)?r.log:[]).slice(0,200).map(normalizeEntry)
    .map(e=>({d:DATE.test(e.d)?e.d:'',k:KINDS.includes(e.k)?e.k:'',t:e.t.slice(0,200)}));
  return {
    coins:num(r.coins,D.coins,0,1e9),berries:int(r.berries,D.berries,0,1e7),gold:int(r.gold,D.gold,0,1e7),crystal:int(r.crystal,D.crystal,0,1e7),
    pity:int(r.pity,D.pity,0,49),streak:int(r.streak,D.streak,0,1e5),lastDay:DATE.test(r.lastDay)?r.lastDay:'',grace:int(r.grace,D.grace,0,1),
    books:int(r.books,D.books,0,1e6),line,level:int(r.level,D.level,1,maxLv),xp:int(r.xp,D.xp,0,1e6),
    hunger:int(r.hunger,D.hunger,0,100),last:num(r.last,Date.now(),0,Date.now()),pages:int(r.pages,D.pages,0,1e9),chaps:int(r.chaps,D.chaps,0,1e9),
    log,done,remote:r.remote!==false,
    cfg:{page:num(c.page,D.cfg.page,0,1e6),chap:num(c.chap,D.cfg.chap,0,1e6),price:int(c.price,D.cfg.price,1,1e6),xp:int(c.xp,D.cfg.xp,1,1e6),book:int(c.book,D.cfg.book,0,1e6)}
  };
}
function normalizeEntry(e){
  if(e&&typeof e==='object')return {d:String(e.d||''),k:String(e.k||''),t:String(e.t||'')};
  const s=String(e),m=s.match(/^(\d{2})\/(\d{2})\/(\d{4}) · (.*)$/);
  const d=m?m[3]+'-'+m[2]+'-'+m[1]:'',raw=m?m[4]:s;
  const k=/^\+\d+ páginas/.test(raw)?'pages':/^\+\d+ capítulos/.test(raw)?'chaps':'';
  return {d,k,t:OLD_PT.reduce((t,[re,to])=>t.replace(re,to),raw)};
}

// Replace the whole state with a sanitized copy of the given saved object.
export function replaceState(saved){
  const n=sanitize(saved);
  for(const k of Object.keys(S))delete S[k];
  Object.assign(S,n);
}
export function resetState(){replaceState(null);S.last=Date.now()}

try{replaceState(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){replaceState(null)}

export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// Manual backup code (sprites are not included)
export const exportCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export const MAX_CODE=500000;
export function importCode(code){
  code=String(code).trim();
  if(!code||code.length>MAX_CODE)throw new Error('bad code');
  replaceState(JSON.parse(decodeURIComponent(escape(atob(code)))));save();
}
