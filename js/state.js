// Game state: a single object S, mutated in place so every module sees the same reference.
export const KEY='bookling-v1';
export const DEF={coins:0,berries:0,gold:0,crystal:0,pity:0,streak:0,lastDay:'',grace:0,books:0,line:0,level:1,xp:0,hunger:80,last:Date.now(),pages:0,chaps:0,log:[],done:[],cfg:{page:1,chap:10,price:5,xp:10,book:50}};

const fresh=()=>JSON.parse(JSON.stringify(DEF));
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
function normalizeEntry(e){
  if(e&&typeof e==='object')return {d:String(e.d||''),k:String(e.k||''),t:String(e.t||'')};
  const s=String(e),m=s.match(/^(\d{2})\/(\d{2})\/(\d{4}) · (.*)$/);
  const d=m?m[3]+'-'+m[2]+'-'+m[1]:'',raw=m?m[4]:s;
  const k=/^\+\d+ páginas/.test(raw)?'pages':/^\+\d+ capítulos/.test(raw)?'chaps':'';
  return {d,k,t:OLD_PT.reduce((t,[re,to])=>t.replace(re,to),raw)};
}

// Replace the whole state with DEF + the given saved object (new fields enter by themselves).
export function replaceState(saved){
  const n=Object.assign(fresh(),saved||{});
  n.cfg=Object.assign({},DEF.cfg,n.cfg);
  n.log=(Array.isArray(n.log)?n.log:[]).map(normalizeEntry);
  for(const k of Object.keys(S))delete S[k];
  Object.assign(S,n);
}
export function resetState(){replaceState(null);S.last=Date.now()}

try{replaceState(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){replaceState(null)}

export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// Manual backup code (sprites are not included)
export const exportCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export function importCode(code){replaceState(JSON.parse(decodeURIComponent(escape(atob(code.trim())))));save()}
