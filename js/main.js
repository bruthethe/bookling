import {S,save,exportCode,importCode,resetState} from './state.js';
import {$,toast} from './dom.js';
import {render,showPack,petMarkup} from './ui.js';
import {gain,buyMax,finishBook,eat,creature} from './economy.js';
import {playEvolution,isEvolving} from './evolve.js';
import {initPwa} from './pwa.js';
import {t,setLang,translatePage} from './i18n.js';
import {loadSprites,importSprites,importBadges,onSpritesChange,downloadAll} from './sprites.js';

// Reading
$('addPages').onclick=()=>{const n=parseInt($('pages').value);if(!n||n<1)return;gain(n,S.cfg.page,'pages');$('pages').value='';save();render()};
$('addChaps').onclick=()=>{const n=parseInt($('chaps').value);if(!n||n<1)return;gain(n,S.cfg.chap,'chaps');$('chaps').value='';save();render()};
$('bookBtn').onclick=()=>{finishBook();save();render()};

// Berries
$('pack').onclick=e=>{if(e.target===$('pack'))$('pack').close()}; // tap outside to close
document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
  const r=buyMax();if(!r)return;
  showPack(r.q,r.c);save();render()});

async function feed(kind){
  if(isEvolving())return;
  const from=creature();
  const r=eat(kind);if(!r)return;
  save();
  if(!r.evolved){
    const el=$('petArt');el.classList.remove('eat');void el.offsetWidth;el.classList.add('eat');
    render();return;
  }
  const to=creature();
  const anim=playEvolution({fromHTML:petMarkup(from.id,from.st),toHTML:()=>petMarkup(to.id,to.st),toId:to.id});
  render(); // numbers and bars update now; the picture waits for the animation
  await anim;
  toast(t('evolved',{n:S.level}));
  render();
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
$('saveCfg').onclick=()=>{S.cfg={page:+$('cPage').value||0,chap:+$('cChap').value||0,price:Math.max(1,+$('cPrice').value||5),xp:Math.max(1,+$('cXp').value||10),book:Math.max(0,+$('cBook').value||0)};save();render();toast(t('saved'))};
// Copy to the clipboard; if the browser refuses, fall back to selecting the text.
async function copyCode(){
  const t=$('bk').value;
  try{await navigator.clipboard.writeText(t);return true}
  catch(e){$('bk').select();try{return document.execCommand('copy')}catch(e2){return false}}
}
// Show a short success state on the button itself, then restore its label.
function flash(btn,text){
  clearTimeout(btn._t);
  btn.textContent=text;btn.classList.add('ok');
  btn._t=setTimeout(()=>{btn.textContent=t(btn.dataset.i18n);btn.classList.remove('ok')},2000);
}
// Always regenerate so the code reflects the current progress.
$('cp').onclick=async()=>{
  $('bk').value=exportCode();
  if(await copyCode()){flash($('cp'),t('copied'));toast(t('codeCopied'))}
  else toast(t('copyFailed'));
};
// Restoring replaces progress, so it needs a second tap (like Start over).
const impBtn=$('imp');
function resetImp(){clearTimeout(impBtn._t);delete impBtn.dataset.c;impBtn.textContent=t('restoreBtn')}
impBtn.onclick=()=>{
  if(!impBtn.dataset.c){
    if(!$('rs').value.trim())return toast(t('pasteFirst'));
    impBtn.dataset.c=1;impBtn.textContent=t('sure');impBtn._t=setTimeout(resetImp,4000);return;
  }
  resetImp();
  try{importCode($('rs').value);$('rs').value='';render();toast(t('restored'))}catch(e){toast(t(e.message==='errDamaged'?'errDamaged':'errCode'))}
};
$('reset').onclick=()=>{if($('reset').dataset.c){resetState();save();render();$('reset').textContent=t('startOverBtn');delete $('reset').dataset.c}else{$('reset').dataset.c=1;$('reset').textContent=t('sure');}};

// Sprite import
$('bdIn').onchange=async e=>{
  try{const n=await importBadges([...e.target.files]);toast(n?t('badgesImported',{n}):t('noBadgeFiles'))}
  catch(err){toast(t('importFailed'))}
  e.target.value='';render();
};
$('spIn').onchange=async e=>{
  try{const n=await importSprites([...e.target.files]);toast(n?t('spritesImported',{n}):t('noSpriteFiles'))}
  catch(err){toast(t('importFailed'))}
  e.target.value='';render();
};

$('remoteOn').onchange=e=>{S.remote=e.target.checked;save();render()};
$('dlAll').onclick=async()=>{
  const b=$('dlAll');b.disabled=true;
  const n=await downloadAll(h=>{$('dlInfo').textContent=t('downloading',{n:h})});
  $('dlInfo').textContent=n===151?t('allSaved'):t('someFailed',{n});
  b.disabled=false;render();
};
let frame=0;onSpritesChange(()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})});

// Language: switching also clears any pending "tap again" confirmation
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
  setLang(b.dataset.lang);resetImp();delete $('reset').dataset.c;translatePage();render();
});

translatePage();initPwa();
render();loadSprites().then(render);setInterval(render,60000);
