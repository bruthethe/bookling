import {S,save,exportCode,importCode,resetState} from './state.js';
import {$,toast} from './dom.js';
import {render,showPack} from './ui.js';
import {gain,buyMax,finishBook,eat,migrateStreak} from './economy.js';
import {initPwa} from './pwa.js';
import {loadSprites,importSprites,importBadges,onSpritesChange,downloadAll} from './sprites.js';

// Reading
$('addPages').onclick=()=>{const n=parseInt($('pages').value);if(!n||n<1)return;gain(n,S.cfg.page,'pages','pages');$('pages').value='';save();render()};
$('addChaps').onclick=()=>{const n=parseInt($('chaps').value);if(!n||n<1)return;gain(n,S.cfg.chap,'manga chapters','chaps');$('chaps').value='';save();render()};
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
$('saveCfg').onclick=()=>{S.cfg={page:+$('cPage').value||0,chap:+$('cChap').value||0,price:Math.max(1,+$('cPrice').value||5),xp:Math.max(1,+$('cXp').value||10),book:Math.max(0,+$('cBook').value||0)};save();render();toast('Saved')};
$('exp').onclick=()=>{$('bk').value=exportCode();$('bk').select()};
$('imp').onclick=()=>{try{importCode($('bk').value);render();toast('Imported')}catch(e){toast('Invalid code')}};
$('reset').onclick=()=>{if($('reset').dataset.c){resetState();save();render();$('reset').textContent='Start over';delete $('reset').dataset.c}else{$('reset').dataset.c=1;$('reset').textContent='Are you sure? Tap again';}};

// Sprite import
$('bdIn').onchange=async e=>{
  try{const n=await importBadges([...e.target.files]);toast(n?n+' badge(s) imported':'No files named 1 to 8 found')}
  catch(err){toast('Import failed')}
  e.target.value='';render();
};
$('spIn').onchange=async e=>{
  try{const n=await importSprites([...e.target.files]);toast(n?n+' sprite(s) imported':'No files named by number (e.g. 1.gif)')}
  catch(err){toast('Import failed')}
  e.target.value='';render();
};

$('remoteOn').onchange=e=>{S.remote=e.target.checked;save();render()};
$('dlAll').onclick=async()=>{
  const b=$('dlAll');b.disabled=true;
  const n=await downloadAll(h=>{$('dlInfo').textContent='Downloading… '+h+' / 151'});
  $('dlInfo').textContent=n===151?'All 151 sprites saved on this device.':n+' / 151 saved. Some failed, check your connection and try again.';
  b.disabled=false;render();
};
let frame=0;onSpritesChange(()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})});

initPwa();
migrateStreak();render();loadSprites().then(render);setInterval(render,60000);
