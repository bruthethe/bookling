// Game state: a single object S, mutated in place so every module sees the same reference.
import {LINES} from './data.js';
export const KEY='bookling-v1';
export const DEF={coins:0,berries:0,gold:0,crystal:0,pity:0,streak:0,lastDay:'',grace:0,books:0,line:0,level:1,xp:0,hunger:80,last:Date.now(),pages:0,chaps:0,spent:0,ate_common:0,ate_gold:0,ate_crystal:0,done:[],remote:true,cfg:{page:1,chap:10,price:5,xp:10,book:50}};

export const S={};

// Anything that comes from outside (backup code, localStorage) is untrusted: rebuild the
// state from DEF's keys only, with every field forced to the right type and range.
const num=(v,d,min,max)=>{v=typeof v==='number'&&isFinite(v)?v:d;return Math.min(max,Math.max(min,v))};
const int=(v,d,min,max)=>Math.floor(num(v,d,min,max));
const DATE=/^\d{4}-\d{2}-\d{2}$/;
function sanitize(raw){
  const r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const c=r.cfg&&typeof r.cfg==='object'?r.cfg:{};
  const D=DEF,line=int(r.line,D.line,0,LINES.length-1),maxLv=[20,30,40][LINES[line].length-1];
  const seen=new Set();
  const done=(Array.isArray(r.done)?r.done:[]).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<LINES.length&&!seen.has(i)&&seen.add(i));
  return {
    coins:num(r.coins,D.coins,0,1e9),berries:int(r.berries,D.berries,0,1e7),gold:int(r.gold,D.gold,0,1e7),crystal:int(r.crystal,D.crystal,0,1e7),
    pity:int(r.pity,D.pity,0,49),streak:int(r.streak,D.streak,0,1e5),lastDay:DATE.test(r.lastDay)?r.lastDay:'',grace:int(r.grace,D.grace,0,1),
    books:int(r.books,D.books,0,1e6),line,level:int(r.level,D.level,1,maxLv),xp:int(r.xp,D.xp,0,1e6),
    hunger:int(r.hunger,D.hunger,0,100),last:num(r.last,Date.now(),0,Date.now()),pages:int(r.pages,D.pages,0,1e9),chaps:int(r.chaps,D.chaps,0,1e9),
    spent:int(r.spent,D.spent,0,1e12),ate_common:int(r.ate_common,0,0,1e9),ate_gold:int(r.ate_gold,0,0,1e9),ate_crystal:int(r.ate_crystal,0,0,1e9),
    done,remote:r.remote!==false,
    cfg:{page:num(c.page,D.cfg.page,0,1e6),chap:num(c.chap,D.cfg.chap,0,1e6),price:int(c.price,D.cfg.price,1,1e6),xp:int(c.xp,D.cfg.xp,1,1e6),book:int(c.book,D.cfg.book,0,1e6)}
  };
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

// Manual backup code (sprites are not included): "BK1.<payload>.<check>".
// The payload is a JSON list of values in the fixed order below, in URL-safe base64. Only ever
// add new fields at the END of ORDER (missing trailing values fall back to defaults); anything
// else needs a new version prefix.
const ORDER=['coins','berries','gold','crystal','pity','streak','lastDay','grace','books','line','level','xp','hunger','last','pages','chaps','spent','ate_common','ate_gold','ate_crystal','done','remote'];
const CFG=['page','chap','price','xp','book'];
const b64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const check=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return (h%1679616).toString(36).padStart(4,'0')};
export const exportCode=()=>{const p=b64(JSON.stringify([...ORDER.map(k=>S[k]),...CFG.map(k=>S.cfg[k])]));return 'BK1.'+p+'.'+check(p)};
export const MAX_CODE=500000;
export function importCode(code){
  code=String(code).replace(/\s+/g,'');
  if(!code||code.length>MAX_CODE)throw new Error('Invalid code');
  let saved;
  try{
    if(code.startsWith('BK1.')){
      const [,p,c,...extra]=code.split('.');
      if(!p||c!==check(p)||extra.length)throw new Error('Code is damaged or incomplete');
      const v=JSON.parse(unb64(p));if(!Array.isArray(v))throw 0;
      saved={cfg:{}};ORDER.forEach((k,i)=>saved[k]=v[i]);CFG.forEach((k,i)=>saved.cfg[k]=v[ORDER.length+i]);
    }else saved=JSON.parse(unb64(code)); // old format: the whole state as JSON
  }catch(e){throw new Error(e.message&&e.message.startsWith('Code is')?e.message:'Invalid code')}
  replaceState(saved);save();
}
