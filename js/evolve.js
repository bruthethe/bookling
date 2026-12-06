// Evolution animation: the old picture flashes white faster and faster, then the new one fades
// in from the white with a pop, a burst of stars, and the app colours shifting to the new creature.
// With "reduce motion" on, a calm version plays instead: a slow cross-fade, no flashing, no stars.
// Everything is driven by CSS classes (no inline style attributes: the CSP forbids them).
import {S} from './state.js';
import {$} from './dom.js';
import {applyTheme} from './theme.js';
import {getSprite,wantSprites,isFetching} from './sprites.js';

let busy=false;
export const isEvolving=()=>busy;

const wait=ms=>new Promise(r=>setTimeout(r,ms));
const frame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

// Flash intervals: start slow and speed up (each is 82% of the previous, down to ~55 ms)
const FLASHES=(()=>{const a=[];for(let d=480;d>55;d*=.82)a.push(Math.round(d));return a})();
const STAR_COLORS=['#ffd23f','#ffffff','var(--ac)','var(--ok)','#ffb703'];

function burst(fx,count,spread){
  for(let i=0;i<count;i++){
    const s=document.createElement('i');s.className='spark';
    const ang=Math.random()*Math.PI*2,dist=spread*(.45+Math.random()*.7);
    s.style.setProperty('--dx',Math.round(Math.cos(ang)*dist)+'px');
    s.style.setProperty('--dy',Math.round(Math.sin(ang)*dist)+'px');
    s.style.setProperty('--sz',Math.round(8+Math.random()*14)+'px');
    s.style.setProperty('--t',(1+Math.random()*.7).toFixed(2)+'s');
    s.style.setProperty('--d',(Math.random()*.3).toFixed(2)+'s');
    s.style.setProperty('--c',STAR_COLORS[Math.floor(Math.random()*STAR_COLORS.length)]);
    fx.appendChild(s);
  }
}

// fromHTML: markup of the current picture; toHTML(): markup of the new one (called late, so a
// sprite that was still downloading can make it in); toId: dex number of the new creature.
export async function playEvolution({fromHTML,toHTML,toId}){
  if(busy)return;
  busy=true; // set before any await, so render() leaves the picture alone from this moment on
  const pet=$('petArt'),fx=$('fx'),aura=$('aura');
  try{
    pet.innerHTML=fromHTML;
    wantSprites([toId]); // start fetching the new sprite while the old one flashes

    if(reducedMotion()){ // calm version: fade out, swap (colours shift too), fade in
      pet.classList.add('calm');
      await frame();pet.classList.add('calm-out');
      await wait(750);
      {const t0=Date.now();while(!getSprite(toId)&&isFetching(toId)&&Date.now()-t0<2500)await wait(100)}
      pet.innerHTML=toHTML();applyTheme(toId);
      await frame();pet.classList.remove('calm-out');
      await wait(900);
      return;
    }
    aura.classList.add('on');

    // 1) flashing silhouette, faster and faster
    pet.classList.add('evo');
    for(let i=0;i<FLASHES.length;i++){
      pet.classList.toggle('evo-white',i%2===0);
      await wait(FLASHES[i]);
    }
    pet.classList.add('evo-white');
    await wait(260);

    // 2) wait (at most 2.5 s) for the new sprite only while it is actually downloading
    {const t0=Date.now();while(!getSprite(toId)&&isFetching(toId)&&Date.now()-t0<2500)await wait(100)}

    // 3) reveal: swap, shift the colours, fade out of the white, pop, stars
    pet.innerHTML=toHTML();
    applyTheme(toId);
    pet.classList.add('evo-fade','evo-pop');
    await frame();
    pet.classList.remove('evo-white');
    aura.classList.remove('on');
    burst(fx,22,120);
    await wait(650);
    burst(fx,14,95);
    await wait(1500);
  }finally{
    pet.classList.remove('evo','evo-white','evo-fade','evo-pop','calm','calm-out');
    aura.classList.remove('on');
    fx.replaceChildren();
    busy=false;
  }
}
