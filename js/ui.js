import {LINES,BADGE_ENDS,BSHAPES} from './data.js';
import {S} from './state.js';
import {$} from './dom.js';
import {BSP,dbOk,getSprite,wantSprites} from './sprites.js';
import {isEvolving} from './evolve.js';
import {art} from './art.js';
import {applyTheme} from './theme.js';
import {HUNGER_MIN,tick,lineInfo,stageOf,xpNeed,badgeGot,badgeCount,daysSince,streakToday,streakMult} from './economy.js';

// The pet's picture: its sprite when we have one, else the original placeholder art
export const petMarkup=(id,st)=>getSprite(id)?'<img class="sp" alt="" src="'+getSprite(id)+'">':art(id,st);

export function render(){
  tick();
  const info=lineInfo(),st=stageOf(),id=LINES[S.line][st];
  const finished=S.done.length>=LINES.length;
  const reached=S.done.flatMap(i=>LINES[i]);if(!finished)reached.push(...LINES[S.line].slice(0,st+1));
  wantSprites(reached);
  if(!isEvolving()){ // the evolution animation owns the picture and the colours while it plays
    $('petArt').innerHTML=petMarkup(id,st);
    applyTheme(id);
  }
  $('spInfo').textContent=LINES.flat().filter(getSprite).length+' of 151 sprites loaded'+(dbOk?'':' (no storage: kept only until you close)');
  $('petName').textContent='Level '+S.level;
  const nextEv=info.ev[st];
  $('petSub').textContent=nextEv?'Evolves at level '+nextEv:'Final form';
  const need=xpNeed(S.level);
  $('xpTxt').textContent=S.xp+' / '+need;$('xpBar').style.width=(S.xp/need*100)+'%';
  $('hgTxt').textContent=S.hunger+'%'+(S.hunger<50?' · hungry (no XP)':'');
  $('hgBar').style.width=S.hunger+'%';
  $('coins').textContent='🪙 '+Math.floor(S.coins);$('berries').textContent='🍓 '+S.berries;
  $('feed').disabled=S.berries<1||finished;
  $('feedInfo').textContent=finished?'Dex complete! 🏆':'';
  $('rateInfo').textContent='Total read: '+S.pages+' pages, '+S.chaps+' chapters.';
  const dv=daysSince(),sn=streakToday(),shown=(dv===null||dv>2||(dv===2&&S.grace<1))?0:S.streak;
  $('streakTxt').textContent=shown+(shown===1?' day in a row':' days in a row');
  $('streakSub').textContent="Today's bonus: +"+Math.round((streakMult(sn)-1)*100)+'%'+(dv===0?' (already read today)':' (read today to keep it)')+(S.grace>0?' · 1 grace day saved':'');
  $('bookInfo').textContent='Books finished: '+(S.books||0);
  const hasR=S.gold>0||S.crystal>0,canR=S.hunger>=50&&!finished;
  $('rareRow').style.display=hasR?'flex':'none';
  $('feedGold').textContent='Give 🍙 ×'+S.gold;$('feedGold').disabled=S.gold<1||!canR;
  $('feedCrystal').textContent='Give 🍔 ×'+S.crystal;$('feedCrystal').disabled=S.crystal<1||!canR;
  $('rareInfo').textContent=hasR&&S.hunger<50?'Onigiri and burgers need hunger of 50% or more.':'';
  const hPh=60/HUNGER_MIN;
  $('rules').innerHTML='<li><b>Coins:</b> 1 page = '+S.cfg.page+' · 1 manga chapter = '+S.cfg.chap+'.</li>'
   +'<li><b>Berry:</b> costs '+S.cfg.price+' coins and gives '+S.cfg.xp+' XP.</li>'
   +'<li><b>Hunger:</b> goes from 0 to 100%. Drops 1 point every '+HUNGER_MIN+' min ('+hPh+' per hour), even with the app closed. From 100% to 50% takes '+(50*HUNGER_MIN/60)+' h, and to 0% takes '+(100*HUNGER_MIN/60)+' h.</li>'
   +'<li><b>Eating:</b> each berry restores 25 hunger. Below 50% hunger a berry only feeds the pet and gives no XP. Zero hunger has no other penalty.</li>'
   +'<li><b>Streak:</b> each day in a row with logged reading gives +5% reading coins from the 2nd day, up to +50% on the 11th. Every 7 days in a row you keep 1 grace day, which covers one day without reading. Without a grace day, skipping a day resets the streak.</li>'
   +'<li><b>Finished book:</b> +'+S.cfg.book+' coins and a free snack with a better chance of being special (40% onigiri, 10% burger).</li>'
   +'<li><b>Special food:</b> every berry you buy can turn out to be an onigiri 🍙 (8%, worth 2× XP) or a burger 🍔 (1.5%, worth 5× XP). After 50 without a special one, the next is guaranteed. Special food can only be given at 50% hunger or more.</li>'
   +'<li><b>Badges:</b> 8 in total, earned by completing the line that ends at dex #18, #38, #57, #76, #94, #112, #132 and #151.</li>'
   +'<li><b>Level:</b> leveling up from level N costs 6 + 2×N XP.</li>'
   +'<li><b>Evolution:</b> 3-stage lines evolve at levels 16 and 32 (max 40). 2-stage lines evolve at 15 (max 30). No evolution: max 20. When a line is complete, the next creature arrives.</li>';
  const nf=n=>Math.floor(n).toLocaleString();
  $('stats').replaceChildren(...[
    ['Pages read',S.pages],['Manga chapters read',S.chaps],['Books finished',S.books],['Coins spent',S.spent],
    ['🍓 Berries eaten',S.ate_common],['🍙 Onigiri eaten',S.ate_gold],['🍔 Burgers eaten',S.ate_crystal]
  ].map(([k,v])=>{const d=document.createElement('div');d.className='stat';
    const a=document.createElement('span'),b=document.createElement('b');a.textContent=k;b.textContent=nf(v);d.append(a,b);return d}));
  $('dexCount').textContent='('+(S.done.reduce((a,i)=>a+LINES[i].length,0)+(finished?0:st+1))+'/151)';
  $('badges').innerHTML=BADGE_ENDS.map((e,i)=>'<div class="bd'+(badgeGot(e)?'':' off')+'">'+(BSP[i+1]?'<img alt="" src="'+BSP[i+1]+'">':'<svg viewBox="0 0 44 44"><g fill="hsl('+(45*i+10)+',70%,55%)">'+BSHAPES[i]+'</g><circle cx="22" cy="22" r="5" fill="#fff" fill-opacity=".55"/></svg>')+'<span>#'+e+'</span></div>').join('');
  $('bdInfo').textContent=Object.keys(BSP).length+' of 8 badges loaded';
  $('badgeCount').textContent='('+badgeCount()+'/8)';
  $('dexGrid').innerHTML=LINES.map((ln,i)=>{const dn=S.done.includes(i),cur=i===S.line&&!finished;return ln.map((n,j)=>{const c=dn?'got':cur?(j<st?'got':j===st?'now':'lock'):'lock';return getSprite(n)?'<div class="dx '+c+'"><img alt="" src="'+getSprite(n)+'"></div>':'<div class="dx ns '+(c==='lock'?'':c)+'">'+n+'</div>'}).join('')}).join('');
  $('remoteOn').checked=S.remote;
  $('cPage').value=S.cfg.page;$('cChap').value=S.cfg.chap;$('cPrice').value=S.cfg.price;$('cXp').value=S.cfg.xp;$('cBook').value=S.cfg.book;
  const nb=Math.floor(S.coins/S.cfg.price);
  document.querySelectorAll('[data-buy]').forEach(b=>{b.disabled=nb<1;b.textContent=nb>0?'Buy max ('+nb+')':'Buy max'});
}

// What came out of a purchase, shown as one "sticker" card per kind of berry
const STICKERS=[['common','🍓','Berry',1],['gold','🍙','Onigiri',2],['crystal','🍔','Burger',5]];
export function showPack(q,c){
  $('packTitle').textContent='You got '+q+(q===1?' snack':' snacks');
  const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
  $('packCards').replaceChildren(...STICKERS.filter(([k])=>c[k]).map(([k,icon,name,mult])=>{
    const card=el('div','sticker '+k,'');
    card.append(el('span','icon',icon),el('b','',name),el('span','qty','×'+c[k]),el('small','','+'+S.cfg.xp*mult+' XP each'));
    return card;
  }));
  $('pack').showModal();
}
