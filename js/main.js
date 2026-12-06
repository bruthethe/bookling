import {S,save,exportCode,importCode,resetState} from './state.js';
import {$,toast} from './dom.js';
import {render,showPack} from './ui.js';
import {gain,buyMax,finishBook,eat,migrateStreak} from './economy.js';
import {loadSprites,importSprites,importBadges} from './sprites.js';

// Reading
$('addPages').onclick=()=>{const n=parseInt($('pages').value);if(!n||n<1)return;gain(n,S.cfg.page,'páginas','pages');$('pages').value='';save();render()};
$('addChaps').onclick=()=>{const n=parseInt($('chaps').value);if(!n||n<1)return;gain(n,S.cfg.chap,'capítulos de mangá','chaps');$('chaps').value='';save();render()};
$('bookBtn').onclick=()=>{finishBook();save();render()};

// Berries
document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
  const r=buyMax();if(!r)return;
  showPack(r.q,r.c);save();render()});

function feed(kind){
  if(!eat(kind))return;
  const el=$('petArt');el.classList.remove('eat');void el.offsetWidth;el.classList.add('eat');
  save();render();
}
$('feed').onclick=()=>feed('common');
$('feedGold').onclick=()=>feed('gold');
$('feedCrystal').onclick=()=>feed('crystal');

// Tabs
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));
  ['pet','read','dex','cfg'].forEach(t=>$('tab-'+t).hidden=t!==b.dataset.t);
});

// Settings
$('saveCfg').onclick=()=>{S.cfg={page:+$('cPage').value||0,chap:+$('cChap').value||0,price:Math.max(1,+$('cPrice').value||5),xp:Math.max(1,+$('cXp').value||10),book:Math.max(0,+$('cBook').value||0)};save();render();toast('Salvo')};
$('exp').onclick=()=>{$('bk').value=exportCode();$('bk').select()};
$('imp').onclick=()=>{try{importCode($('bk').value);render();toast('Importado')}catch(e){toast('Código inválido')}};
$('reset').onclick=()=>{if($('reset').dataset.c){resetState();save();render();$('reset').textContent='Recomeçar do zero';delete $('reset').dataset.c}else{$('reset').dataset.c=1;$('reset').textContent='Tem certeza? Toque de novo';}};

// Sprite import
$('bdIn').onchange=async e=>{
  try{const n=await importBadges([...e.target.files]);toast(n?n+' insígnia(s) importada(s)':'Nenhum arquivo de 1 a 8 encontrado')}
  catch(err){toast('Falha ao importar')}
  e.target.value='';render();
};
$('spIn').onchange=async e=>{
  try{const n=await importSprites([...e.target.files]);toast(n?n+' sprite(s) importados':'Nenhum arquivo com nome de número (ex: 1.gif)')}
  catch(err){toast('Falha ao importar')}
  e.target.value='';render();
};

migrateStreak();render();loadSprites().then(render);setInterval(render,60000);
