// PWA glue: service worker, persistent storage, install button.
import {$} from './dom.js';
import {t} from './i18n.js';

export function initPwa(){
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
  // Ask the browser not to evict our data under storage pressure (Chrome decides silently).
  const st=navigator.storage;
  const show=async()=>{
    if(!st||!st.persisted){$('persistInfo').dataset.i18n='persistNo';$('persistInfo').textContent=t('persistNo');return}
    const ok=await st.persisted();
    $('persistInfo').dataset.i18n=ok?'persistYes':'persistMaybe';$('persistInfo').textContent=t($('persistInfo').dataset.i18n);
  };
  (st&&st.persist?st.persist().catch(()=>{}):Promise.resolve()).then(show);

  // "Install app" button when the browser offers it
  let deferred=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('installBtn').hidden=false});
  $('installBtn').onclick=async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice.catch(()=>{});deferred=null;$('installBtn').hidden=true};
  window.addEventListener('appinstalled',()=>{$('installBtn').hidden=true});
}
