// Translations. The chosen language is kept apart from the game state (so it is not part of a
// backup code). Static text is marked in index.html with data-i18n*; text built in JS uses t().
import en from './lang/en.js';
import pt from './lang/pt.js';
import es from './lang/es.js';

const DICT={en,pt,es};
const LOCALE={en:'en',pt:'pt-BR',es:'es'};
const KEY='bookling-lang';

function detect(){
  try{const s=localStorage.getItem(KEY);if(DICT[s])return s}catch(e){}
  const n=(navigator.language||'en').slice(0,2).toLowerCase();
  return DICT[n]?n:'en';
}
let lang=detect();

export const getLang=()=>lang;
export const locale=()=>LOCALE[lang];
// Text for a key, with {name} filled from p. Uses the "_1" form when p.n is 1 and one exists.
export function t(key,p){
  const d=DICT[lang];
  if(p&&p.n===1&&((key+'_1') in d||(key+'_1') in en))key+='_1';
  const s=d[key]??en[key]??key;
  return p?s.replace(/\{(\w+)\}/g,(m,k)=>k in p?p[k]:m):s;
}

// Fill in everything marked in the HTML. Strings with markup come only from our own files.
export function translatePage(){
  document.documentElement.lang=LOCALE[lang];
  document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=t(e.dataset.i18n)});
  document.querySelectorAll('[data-i18n-html]').forEach(e=>{e.innerHTML=t(e.dataset.i18nHtml)});
  document.querySelectorAll('[data-i18n-ph]').forEach(e=>{e.placeholder=t(e.dataset.i18nPh)});
  document.querySelectorAll('[data-i18n-aria]').forEach(e=>{e.setAttribute('aria-label',t(e.dataset.i18nAria))});
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
}
export function setLang(l){
  if(!DICT[l])return;
  lang=l;try{localStorage.setItem(KEY,l)}catch(e){}
  translatePage();
}
