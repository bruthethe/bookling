import {LINES,BADGE_ENDS,BSHAPES} from './data.js';
import {S} from './state.js';
import {$} from './dom.js';
import {SP,BSP,dbOk} from './sprites.js';
import {art} from './art.js';
import {applyTheme} from './theme.js';
import {HUNGER_MIN,tick,lineInfo,stageOf,xpNeed,badgeGot,badgeCount,daysSince,streakToday,streakMult} from './economy.js';

export function render(){
  tick();
  const info=lineInfo(),st=stageOf(),id=LINES[S.line][st];
  const finished=S.done.length>=LINES.length;
  $('petArt').innerHTML=SP[id]?'<img class="sp" alt="" src="'+SP[id]+'">':art(id,st);
  applyTheme(id);
  $('spInfo').textContent=Object.keys(SP).length+' de 151 sprites carregados'+(dbOk?'':' (sem armazenamento: valem só até fechar)');
  $('petName').textContent='Nível '+S.level;
  const nextEv=info.ev[st];
  $('petSub').textContent=nextEv?'Evolui no nível '+nextEv:'Forma final';
  const need=xpNeed(S.level);
  $('xpTxt').textContent=S.xp+' / '+need;$('xpBar').style.width=(S.xp/need*100)+'%';
  $('hgTxt').textContent=S.hunger+'%'+(S.hunger<50?' · com fome (sem XP)':'');
  $('hgBar').style.width=S.hunger+'%';
  $('coins').textContent='🪙 '+Math.floor(S.coins);$('berries').textContent='🍓 '+S.berries;
  $('feed').disabled=S.berries<1||finished;
  $('feedInfo').textContent=finished?'Pokédex completa! 🏆':'';
  $('rateInfo').textContent='Total lido: '+S.pages+' págs, '+S.chaps+' caps.';
  const dv=daysSince(),sn=streakToday(),shown=(dv===null||dv>2||(dv===2&&S.grace<1))?0:S.streak;
  $('streakTxt').textContent=shown+(shown===1?' dia seguido':' dias seguidos');
  $('streakSub').textContent='Bônus de hoje: +'+Math.round((streakMult(sn)-1)*100)+'%'+(dv===0?' (já leu hoje)':' (leia hoje para manter)')+(S.grace>0?' · 1 dia de graça guardado':'');
  $('bookInfo').textContent='Livros terminados: '+(S.books||0);
  const hasR=S.gold>0||S.crystal>0,canR=S.hunger>=50&&!finished;
  $('rareRow').style.display=hasR?'flex':'none';
  $('feedGold').textContent='✨ ×'+S.gold;$('feedGold').disabled=S.gold<1||!canR;
  $('feedCrystal').textContent='💎 ×'+S.crystal;$('feedCrystal').disabled=S.crystal<1||!canR;
  $('rareInfo').textContent=hasR&&S.hunger<50?'Berries raras só com fome de 50% ou mais.':'';
  const hPh=60/HUNGER_MIN;
  $('rules').innerHTML='<li><b>Moedas:</b> 1 página = '+S.cfg.page+' · 1 capítulo de mangá = '+S.cfg.chap+'.</li>'
   +'<li><b>Berry:</b> custa '+S.cfg.price+' moedas e dá '+S.cfg.xp+' XP.</li>'
   +'<li><b>Fome:</b> vai de 0 a 100%. Cai 1 ponto a cada '+HUNGER_MIN+' min ('+hPh+' por hora), mesmo com o app fechado. De 100% até 50% leva '+(50*HUNGER_MIN/60)+' h, e até 0% leva '+(100*HUNGER_MIN/60)+' h.</li>'
   +'<li><b>Comer:</b> cada berry restaura 25 de fome. Com a fome abaixo de 50%, a berry só mata a fome e não dá XP. Fome zerada não tem outro castigo.</li>'
   +'<li><b>Sequência:</b> cada dia seguido com leitura registrada dá +5% nas moedas de leitura a partir do 2º dia, até +50% no 11º. A cada 7 dias seguidos você guarda 1 dia de graça, que cobre um dia sem ler. Sem graça, pular um dia zera a sequência.</li>'
   +'<li><b>Livro terminado:</b> +'+S.cfg.book+' moedas e uma berry grátis com chance maior de ser rara (40% dourada, 10% cristal).</li>'
   +'<li><b>Berries raras:</b> cada berry comprada pode vir dourada ✨ (8%, vale 2× o XP) ou cristal 💎 (1,5%, vale 5× o XP). Depois de 50 sem raro, a próxima vem garantida. As raras só podem ser dadas com fome de 50% ou mais.</li>'
   +'<li><b>Insígnias:</b> 8 no total, ganhas ao completar a linha que termina nos Pokémon #18, #38, #57, #76, #94, #112, #132 e #151.</li>'
   +'<li><b>Nível:</b> subir do nível N custa '+'6 + 2×N de XP.</li>'
   +'<li><b>Evolução:</b> 3 estágios evoluem nos níveis 16 e 32 (máx. 40). 2 estágios evoluem no 15 (máx. 30). Sem evolução, máx. 20. Ao completar a linha, entra o próximo Pokémon.</li>';
  $('log').innerHTML=S.log.slice(0,15).map(l=>'<div class="log">'+l+'</div>').join('')||'<small>Nada ainda.</small>';
  $('dexCount').textContent='('+(S.done.reduce((a,i)=>a+LINES[i].length,0)+(finished?0:st+1))+'/151)';
  $('badges').innerHTML=BADGE_ENDS.map((e,i)=>'<div class="bd'+(badgeGot(e)?'':' off')+'">'+(BSP[i+1]?'<img alt="" src="'+BSP[i+1]+'">':'<svg viewBox="0 0 44 44"><g fill="hsl('+(45*i+10)+',70%,55%)">'+BSHAPES[i]+'</g><circle cx="22" cy="22" r="5" fill="#fff" fill-opacity=".55"/></svg>')+'<span>#'+e+'</span></div>').join('');
  $('bdInfo').textContent=Object.keys(BSP).length+' de 8 insígnias carregadas';
  $('badgeCount').textContent='('+badgeCount()+'/8)';
  $('dexGrid').innerHTML=LINES.map((ln,i)=>{const dn=S.done.includes(i),cur=i===S.line&&!finished;return ln.map((n,j)=>{const c=dn?'got':cur?(j<st?'got':j===st?'now':'lock'):'lock';return SP[n]?'<div class="dx '+c+'"><img alt="" src="'+SP[n]+'"></div>':'<div class="dx ns '+(c==='lock'?'':c)+'">'+n+'</div>'}).join('')}).join('');
  $('cPage').value=S.cfg.page;$('cChap').value=S.cfg.chap;$('cPrice').value=S.cfg.price;$('cXp').value=S.cfg.xp;$('cBook').value=S.cfg.book;
  const nb=Math.floor(S.coins/S.cfg.price);
  document.querySelectorAll('[data-buy]').forEach(b=>{b.disabled=nb<1;b.textContent=nb>0?'Comprar máx. ('+nb+')':'Comprar máx.'});
}

export function showPack(q,c){
  $('packRes').innerHTML='<div class="pk"><span>'+q+' comprada'+(q>1?'s':'')+'</span>'
   +(c.common?'<span>🍓 ×'+c.common+'</span>':'')
   +(c.gold?'<span class="g">✨ dourada ×'+c.gold+'</span>':'')
   +(c.crystal?'<span class="c">💎 cristal ×'+c.crystal+'</span>':'')+'</div>';
}
