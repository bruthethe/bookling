// Game state: a single object S, mutated in place so every module sees the same reference.
export const KEY='leitor-tamagotchi-v1'; // kept as-is so saves from the prototype still load
export const DEF={coins:0,berries:0,gold:0,crystal:0,pity:0,streak:0,lastDay:'',grace:0,books:0,line:0,level:1,xp:0,hunger:80,last:Date.now(),pages:0,chaps:0,log:[],done:[],cfg:{page:1,chap:10,price:5,xp:10,book:50}};

const fresh=()=>JSON.parse(JSON.stringify(DEF));
export const S={};

// Replace the whole state with DEF + the given saved object (new fields enter by themselves).
export function replaceState(saved){
  const n=Object.assign(fresh(),saved||{});
  n.cfg=Object.assign({},DEF.cfg,n.cfg);
  for(const k of Object.keys(S))delete S[k];
  Object.assign(S,n);
}
export function resetState(){replaceState(null);S.last=Date.now()}

try{replaceState(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){replaceState(null)}

export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// Manual backup code (sprites are not included)
export const exportCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export function importCode(code){replaceState(JSON.parse(decodeURIComponent(escape(atob(code.trim())))));save()}
