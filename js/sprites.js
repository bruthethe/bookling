// Sprites. Priority: files imported by the user (SP) > sprites fetched from the open
// PokeAPI/sprites project (RP) > the original placeholder art (art.js).
// Everything lives in the browser (IndexedDB) as blobs: user imports under the numeric key,
// badges under 'bN', fetched sprites under 'rN'.
import {S} from './state.js';

export const SP={},BSP={},RP={};
export let dbOk=true;
let loaded=false; // fetching waits until the local store has been read, to avoid re-downloading

// Pinned to a commit so the artwork can't change under us. raw.githubusercontent.com first
// (CORS open, serves all 151), jsDelivr as a fallback (it refuses some files of this big repo).
const PIN='d7b009d97244ac1454f6ef44ed808ad5b9f8edab';
const PATH='/sprites/pokemon/versions/generation-v/black-white/animated/';
export const SPRITE_SOURCES=[
  'https://raw.githubusercontent.com/PokeAPI/sprites/'+PIN+PATH,
  'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@'+PIN+PATH,
];
const MAX_BYTES=400000;
export const getSprite=id=>SP[id]||RP[id]||null;
let onChange=()=>{};
export const onSpritesChange=f=>{onChange=f};

function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('bookling-sprites',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export async function loadSprites(){
  try{
    const db=await idb(),st=db.transaction('s').objectStore('s');
    const keys=await new Promise(r=>{const q=st.getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])});
    for(const k of keys){const b=await new Promise(r=>{const q=st.get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(b){const u=URL.createObjectURL(b);if(typeof k==='string'&&k[0]==='b')BSP[k.slice(1)]=u;else if(typeof k==='string'&&k[0]==='r')RP[k.slice(1)]=u;else SP[k]=u}}
  }catch(e){dbOk=false}
  loaded=true;
}
async function putSprite(id,blob){
  if(SP[id])URL.revokeObjectURL(SP[id]);
  SP[id]=URL.createObjectURL(blob);
  try{const db=await idb();db.transaction('s','readwrite').objectStore('s').put(blob,id)}catch(e){dbOk=false}
}
async function putRemote(id,blob){
  RP[id]=URL.createObjectURL(blob);
  try{const db=await idb();db.transaction('s','readwrite').objectStore('s').put(blob,'r'+id)}catch(e){dbOk=false}
}
async function putBadge(n,blob){
  if(BSP[n])URL.revokeObjectURL(BSP[n]);
  BSP[n]=URL.createObjectURL(blob);
  try{const db=await idb();db.transaction('s','readwrite').objectStore('s').put(blob,'b'+n)}catch(e){dbOk=false}
}

const MIME={gif:'image/gif',png:'image/png',webp:'image/webp'};

// Returns how many badges were imported (files named 1..8)
export async function importBadges(files){
  let n=0;
  for(const f of files){
    const m=f.name.match(/(\d+)\.(gif|png|webp)$/i);if(!m)continue;
    const k=+m[1];if(k<1||k>8||f.size>MAX_FILE)continue;
    await putBadge(k,new Blob([f],{type:MIME[m[2].toLowerCase()]}));n++;
  }
  return n;
}

function loadJSZip(){return new Promise((res,rej)=>{if(window.JSZip)return res();const s=document.createElement('script');s.src='vendor/jszip.min.js';s.onload=res;s.onerror=()=>rej();document.head.appendChild(s)})}

// Returns how many sprites were imported (files named by dex number, or a ZIP of them)
// Limits keep a huge or booby-trapped file (a "zip bomb") from freezing the tab.
const MAX_FILE=2e6,MAX_ZIP=30e6,MAX_ENTRIES=2000,MAX_TOTAL=60e6;
export async function importSprites(files){
  let n=0,total=0;const kind={};
  const take=async(name,size,getBlob)=>{
    const m=name.match(/(?:^|\/)(\d+)\.(gif|png|webp)$/i);if(!m)return;
    const id=+m[1],ext=m[2].toLowerCase();if(id<1||id>151)return;
    if(/(back|shiny|female)/i.test(name))return;
    if(kind[id]==='gif'&&ext!=='gif')return;
    if(!(size>=0&&size<=MAX_FILE)||total+size>MAX_TOTAL)return; // size is read before decompressing
    total+=size;
    const b=await getBlob();await putSprite(id,new Blob([b],{type:MIME[ext]}));
    if(!kind[id])n++;kind[id]=ext;
  };
  for(const f of files){
    if(/\.zip$/i.test(f.name)){
      if(f.size>MAX_ZIP)throw new Error('zip too big');
      await loadJSZip();const z=await JSZip.loadAsync(f),names=Object.keys(z.files);
      if(names.length>MAX_ENTRIES)throw new Error('zip has too many files');
      for(const p of names){const e=z.files[p];if(!e.dir)await take(p,e._data&&e._data.uncompressedSize,()=>e.async('blob'))}
    }else await take(f.name,f.size,()=>f);
  }
  return n;
}

// Fetching from the open sprite project: lazy, 4 at a time, kept for offline use.
const pending=new Set(),failedAt={},queue=[];let active=0;
async function fetchOne(id){
  try{
    let blob=null;
    for(const base of SPRITE_SOURCES){
      try{
        const r=await fetch(base+id+'.gif',{credentials:'omit',referrerPolicy:'no-referrer'});
        if(!r.ok)continue;
        const b=await r.blob();
        if(b.size>0&&b.size<=MAX_BYTES&&/^image\/gif/.test(b.type)){blob=b;break}
      }catch(e){}
    }
    if(!blob)throw new Error('no source');
    await putRemote(id,blob);delete failedAt[id];
  }catch(e){failedAt[id]=Date.now()}
  finally{pending.delete(id);active--;pump();onChange()}
}
function pump(){while(active<4&&queue.length){const id=queue.shift();active++;fetchOne(id)}}

export const isFetching=id=>pending.has(id);

// Ask for sprites. Does nothing when automatic loading is off, unless forced (the download button).
export function wantSprites(ids,force=false){
  if(!loaded||(!force&&!S.remote))return;
  for(const id of ids){
    if(getSprite(id)||pending.has(id))continue;
    if(!force&&failedAt[id]&&Date.now()-failedAt[id]<300000)continue; // retry a failure after 5 min
    delete failedAt[id];pending.add(id);queue.push(id);
  }
  pump();
}

// Download every sprite for offline use. Resolves with how many of the 151 are available.
export function downloadAll(onProgress){
  const ids=Array.from({length:151},(_,i)=>i+1);
  wantSprites(ids,true);
  return new Promise(res=>{
    const t=setInterval(()=>{
      const have=ids.filter(getSprite).length;onProgress(have);
      if(!ids.some(i=>pending.has(i))){clearInterval(t);res(have)}
    },300);
  });
}
