// Game rules: hunger, levels, evolution, streak, berries. No DOM here except toasts.
import {LINES,BADGE_ENDS} from './data.js';
import {S,save} from './state.js';
import {toast} from './dom.js';

export const HUNGER_MIN=6; // 1 hunger point every 6 min
export function tick(){const now=Date.now();const d=Math.floor((now-S.last)/(HUNGER_MIN*60000));if(d>0){S.hunger=Math.max(0,S.hunger-d);S.last+=d*HUNGER_MIN*60000}}

export const lineInfo=()=>{const n=LINES[S.line].length;return n===3?{max:40,ev:[16,32]}:n===2?{max:30,ev:[15]}:{max:20,ev:[]}};
export const stageOf=()=>{const ev=lineInfo().ev;let st=0;ev.forEach(l=>{if(S.level>=l)st++});return st};
export const xpNeed=l=>6+l*2;
// Which creature (dex number) and stage the pet is right now
export const creature=()=>{const st=stageOf();return {id:LINES[S.line][st],st}};

export const badgeGot=e=>S.done.includes(LINES.findIndex(l=>l[l.length-1]===e));
export const badgeCount=()=>BADGE_ENDS.filter(badgeGot).length;

export function addLog(t,k=''){S.log.unshift({d:dayStr(new Date()),k,t})}

// Day streak
const dayStr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayNum=t=>{const [y,m,d]=t.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/86400000)};
export function daysSince(){return S.lastDay?dayNum(dayStr(new Date()))-dayNum(S.lastDay):null}
export const streakMult=n=>1+0.05*Math.min(10,Math.max(0,n-1));
export function streakToday(){const d=daysSince();if(d===null)return 1;if(d===0)return S.streak;if(d===1)return S.streak+1;if(d===2&&S.grace>0)return S.streak+1;return 1}
function touchStreak(){
  const d=daysSince();if(d===0)return;
  const n=streakToday();if(d===2&&S.grace>0)S.grace--;
  S.streak=n;S.lastDay=dayStr(new Date());
  if(n%7===0)S.grace=Math.min(1,S.grace+1);
}
export function migrateStreak(){
  const ds=new Set();
  (S.log||[]).forEach(l=>{if((l.k==='pages'||l.k==='chaps')&&l.d)ds.add(l.d)});
  if(!ds.size)return;
  const arr=[...ds].sort();let n=1;
  for(let i=arr.length-1;i>0;i--){if(dayNum(arr[i])-dayNum(arr[i-1])===1)n++;else break}
  const last=arr[arr.length-1];
  if(!S.lastDay||(last>=S.lastDay&&n>S.streak)){S.lastDay=last;S.streak=n;if(n>=7&&S.grace<1)S.grace=1;save()}
}

// Reading -> coins
export function gain(n,rate,label,key){
  touchStreak();const m=streakMult(S.streak),g=Math.round(n*rate*m);
  S.coins+=g;S[key]+=n;
  addLog('+'+n+' '+label+' → '+g+' coins'+(m>1?' (streak +'+Math.round((m-1)*100)+'%)':''),key);
  toast('+'+g+' coins 🪙');
}

// Berries: a roll on every purchase
export const rollOne=(pc,pg)=>{const r=Math.random();return r<pc?'crystal':r<pc+pg?'gold':'common'};
const KEYS={common:'berries',gold:'gold',crystal:'crystal'};

// Buy as many berries as the coins allow. Returns {q,c} or null when nothing was bought.
export function buyMax(){
  const q=Math.floor(S.coins/S.cfg.price);if(q<1)return null;
  S.coins-=q*S.cfg.price;const c={common:0,gold:0,crystal:0};
  for(let i=0;i<q;i++){const k=S.pity>=49?(Math.random()<.15?'crystal':'gold'):rollOne(.015,.08);S.pity=k==='common'?S.pity+1:0;c[k]++}
  S.berries+=c.common;S.gold+=c.gold;S.crystal+=c.crystal;
  return {q,c};
}

export function finishBook(){
  S.books=(S.books||0)+1;S.coins+=S.cfg.book;
  const k=rollOne(.1,.4);S[KEYS[k]]++;
  addLog('Finished a book → +'+S.cfg.book+' coins'+(k==='common'?'':k==='gold'?' and a golden berry':' and a crystal berry'));
  toast('Book finished! +'+S.cfg.book+' coins'+(k==='common'?' and 1 berry 🍓':k==='gold'?' and a ✨ golden berry':' and a 💎 crystal berry'));
}

// Feed the pet. Returns false when nothing happened, otherwise {evolved}: true when the pet
// changed stage within its line (the caller plays the animation and shows the toast).
export function eat(kind){
  if(S.done.length>=LINES.length)return false;
  tick();
  const m=kind==='gold'?2:kind==='crystal'?5:1;
  if(kind==='common'){if(S.berries<1)return false;S.berries--}
  else{if(S[kind]<1||S.hunger<50)return false;S[kind]--}
  const faint=S.hunger<50;
  S.hunger=Math.min(100,S.hunger+25);
  if(faint)toast('Too hungry: the berry only fed the pet, no XP');
  else S.xp+=S.cfg.xp*m;
  const line0=S.line,stage0=stageOf();
  levelUp();
  return {evolved:S.line===line0&&stageOf()>stage0};
}

function levelUp(){
  const info=lineInfo();
  while(S.xp>=xpNeed(S.level)){
    const before=stageOf();
    S.xp-=xpNeed(S.level);
    if(S.level>=info.max){ // end of the line: next creature
      const bb=badgeCount();S.done.push(S.line);
      if(S.line<LINES.length-1){S.line++;S.level=1;S.xp=0;toast('🎉 Line complete! A new pet appeared.');addLog('Line '+S.line+' complete')}
      else{S.xp=0;toast('🏆 Dex complete!')}
      {const nb=badgeCount();if(nb>bb)toast('Badge '+nb+' earned! Line complete.')}
      return;
    }
    S.level++;
    if(stageOf()===before)toast('⬆️ Level '+S.level); // evolutions are announced after their animation
  }
}
