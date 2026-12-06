// Sprites imported by the user, stored in the browser (IndexedDB)
export const SP={},BSP={};
export let dbOk=true;

function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('bookling-sprites',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export async function loadSprites(){
  try{
    const db=await idb(),st=db.transaction('s').objectStore('s');
    const keys=await new Promise(r=>{const q=st.getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])});
    for(const k of keys){const b=await new Promise(r=>{const q=st.get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(b){const u=URL.createObjectURL(b);if(typeof k==='string'&&k[0]==='b')BSP[k.slice(1)]=u;else SP[k]=u}}
  }catch(e){dbOk=false}
}
async function putSprite(id,blob){
  if(SP[id])URL.revokeObjectURL(SP[id]);
  SP[id]=URL.createObjectURL(blob);
  try{const db=await idb();db.transaction('s','readwrite').objectStore('s').put(blob,id)}catch(e){dbOk=false}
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
    const k=+m[1];if(k<1||k>8)continue;
    await putBadge(k,new Blob([f],{type:MIME[m[2].toLowerCase()]}));n++;
  }
  return n;
}

function loadJSZip(){return new Promise((res,rej)=>{if(window.JSZip)return res();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=res;s.onerror=()=>rej();document.head.appendChild(s)})}

// Returns how many sprites were imported (files named by dex number, or a ZIP of them)
export async function importSprites(files){
  let n=0;const kind={};
  const take=async(name,getBlob)=>{
    const m=name.match(/(?:^|\/)(\d+)\.(gif|png|webp)$/i);if(!m)return;
    const id=+m[1],ext=m[2].toLowerCase();if(id<1||id>151)return;
    if(/(back|shiny|female)/i.test(name))return;
    if(kind[id]==='gif'&&ext!=='gif')return;
    const b=await getBlob();await putSprite(id,new Blob([b],{type:MIME[ext]}));
    if(!kind[id])n++;kind[id]=ext;
  };
  for(const f of files){
    if(/\.zip$/i.test(f.name)){
      await loadJSZip();const z=await JSZip.loadAsync(f);
      for(const p of Object.keys(z.files)){if(!z.files[p].dir)await take(p,()=>z.files[p].async('blob'))}
    }else await take(f.name,()=>f);
  }
  return n;
}
