import {LINES,BADGE_ENDS,BSHAPES} from './data.js';
import {S} from './state.js';
import {$} from './dom.js';
import {BSP,dbOk,getSprite,wantSprites} from './sprites.js';
import {isEvolving} from './evolve.js';
import {art} from './art.js';
import {applyTheme} from './theme.js';
import {t,locale} from './i18n.js';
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
  $('spInfo').textContent=t('spLoaded',{n:LINES.flat().filter(getSprite).length})+(dbOk?'':t('noStorage'));
  $('petName').textContent=t('level',{n:S.level});
  const nextEv=info.ev[st];
  $('petSub').textContent=nextEv?t('evolvesAt',{n:nextEv}):t('finalForm');
  const need=xpNeed(S.level);
  $('xpTxt').textContent=S.xp+' / '+need;$('xpBar').style.width=(S.xp/need*100)+'%';
  $('hgTxt').textContent=S.hunger+'%'+(S.hunger<50?t('hungry'):'');
  $('hgBar').style.width=S.hunger+'%';
  $('coins').textContent='🪙 '+Math.floor(S.coins);$('berries').textContent='🍓 '+S.berries;
  $('feed').disabled=S.berries<1||finished;
  $('feedInfo').textContent=finished?t('dexComplete'):'';
  $('rateInfo').textContent=t('totalRead',{p:S.pages,c:S.chaps});
  const dv=daysSince(),sn=streakToday(),shown=(dv===null||dv>2||(dv===2&&S.grace<1))?0:S.streak;
  $('streakTxt').textContent=t('days',{n:shown});
  $('streakSub').textContent=t('bonusToday',{n:Math.round((streakMult(sn)-1)*100)})+(dv===0?t('readToday'):t('readToKeep'))+(S.grace>0?t('grace'):'');
  $('bookInfo').textContent=t('booksFinished',{n:S.books||0});
  const hasR=S.gold>0||S.crystal>0,canR=S.hunger>=50&&!finished;
  $('rareRow').style.display=hasR?'flex':'none';
  $('feedGold').textContent=t('giveGold',{n:S.gold});$('feedGold').disabled=S.gold<1||!canR;
  $('feedCrystal').textContent=t('giveCrystal',{n:S.crystal});$('feedCrystal').disabled=S.crystal<1||!canR;
  $('rareInfo').textContent=hasR&&S.hunger<50?t('rareInfo'):'';
  const rp={page:S.cfg.page,chap:S.cfg.chap,price:S.cfg.price,xp:S.cfg.xp,book:S.cfg.book,min:HUNGER_MIN,hph:60/HUNGER_MIN,h50:50*HUNGER_MIN/60,h100:100*HUNGER_MIN/60};
  $('rules').innerHTML=Array.from({length:10},(_,i)=>'<li>'+t('rule'+(i+1),rp)+'</li>').join('');
  const nf=n=>Math.floor(n).toLocaleString(locale());
  $('stats').replaceChildren(...[
    ['sPages',S.pages],['sChaps',S.chaps],['sBooks',S.books],['sSpent',S.spent],
    ['sBerry',S.ate_common],['sGold',S.ate_gold],['sCrystal',S.ate_crystal]
  ].map(([k,v])=>{const d=document.createElement('div');d.className='stat';
    const a=document.createElement('span'),b=document.createElement('b');a.textContent=t(k);b.textContent=nf(v);d.append(a,b);return d}));
  $('dexCount').textContent='('+(S.done.reduce((a,i)=>a+LINES[i].length,0)+(finished?0:st+1))+'/151)';
  $('badges').innerHTML=BADGE_ENDS.map((e,i)=>'<div class="bd'+(badgeGot(e)?'':' off')+'">'+(BSP[i+1]?'<img alt="" src="'+BSP[i+1]+'">':'<svg viewBox="0 0 44 44"><g fill="hsl('+(45*i+10)+',70%,55%)">'+BSHAPES[i]+'</g><circle cx="22" cy="22" r="5" fill="#fff" fill-opacity=".55"/></svg>')+'<span>#'+e+'</span></div>').join('');
  $('bdInfo').textContent=t('bdLoaded',{n:Object.keys(BSP).length});
  $('badgeCount').textContent='('+badgeCount()+'/8)';
  $('dexGrid').innerHTML=LINES.map((ln,i)=>{const dn=S.done.includes(i),cur=i===S.line&&!finished;return ln.map((n,j)=>{const c=dn?'got':cur?(j<st?'got':j===st?'now':'lock'):'lock';return getSprite(n)?'<div class="dx '+c+'"><img alt="" src="'+getSprite(n)+'"></div>':'<div class="dx ns '+(c==='lock'?'':c)+'">'+n+'</div>'}).join('')}).join('');
  $('remoteOn').checked=S.remote;
  $('cPage').value=S.cfg.page;$('cChap').value=S.cfg.chap;$('cPrice').value=S.cfg.price;$('cXp').value=S.cfg.xp;$('cBook').value=S.cfg.book;
  const nb=Math.floor(S.coins/S.cfg.price);
  document.querySelectorAll('[data-buy]').forEach(b=>{b.disabled=nb<1;b.textContent=nb>0?t('buyMaxN',{n:nb}):t('buyMax')});
}

// What came out of a purchase, shown as one "sticker" card per kind of berry
const STICKERS=[['common','🍓','nBerry',1],['gold','🍙','nGold',2],['crystal','🍔','nCrystal',5]];
export function showPack(q,c){
  $('packTitle').textContent=t('packTitle',{n:q});
  const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
  $('packCards').replaceChildren(...STICKERS.filter(([k])=>c[k]).map(([k,icon,name,mult])=>{
    const card=el('div','sticker '+k,'');
    card.append(el('span','icon',icon),el('b','',t(name)),el('span','qty','×'+c[k]),el('small','',t('xpEach',{n:S.cfg.xp*mult})));
    return card;
  }));
  $('pack').showModal();
}
