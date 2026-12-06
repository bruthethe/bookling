import {getSprite} from './sprites.js';

// Theme: app colours come from the current sprite
let themeKey='';
export function setTheme(h1,h2){
  const d=matchMedia('(prefers-color-scheme: dark)').matches,r=document.documentElement.style;
  r.setProperty('--ac','hsl('+h1+',70%,'+(d?62:46)+'%)');
  r.setProperty('--ok','hsl('+h2+',55%,'+(d?52:38)+'%)');
  r.setProperty('--bg','hsl('+h1+',28%,'+(d?9:94)+'%)');
  r.setProperty('--card','hsl('+h1+',22%,'+(d?13:99)+'%)');
  r.setProperty('--line','hsl('+h1+',16%,'+(d?22:85)+'%)');
}
export function themeFromSprite(url,id){
  const im=new Image();
  im.onload=()=>{
    try{
      const c=document.createElement('canvas');c.width=c.height=32;
      const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,32,32);
      const px=x.getImageData(0,0,32,32).data,B=24,w=new Array(B).fill(0),hs=new Array(B).fill(0);
      for(let i=0;i<px.length;i+=4){
        if(px[i+3]<200)continue;
        const R=px[i]/255,G=px[i+1]/255,Bl=px[i+2]/255,mx=Math.max(R,G,Bl),mn=Math.min(R,G,Bl),l=(mx+mn)/2,dl=mx-mn;
        if(dl<.12||l<.15||l>.9)continue;
        const s=dl/(1-Math.abs(2*l-1));if(s<.3)continue;
        let h=mx===R?((G-Bl)/dl)%6:mx===G?(Bl-R)/dl+2:(R-G)/dl+4;h=(h*60+360)%360;
        const b=Math.floor(h/360*B)%B;w[b]+=s;hs[b]+=h*s;
      }
      let a=0;for(let i=1;i<B;i++)if(w[i]>w[a])a=i;
      if(w[a]===0)return setTheme((id*47)%360,(id*47+40)%360);
      let b2=-1;for(let i=0;i<B;i++){const dist=Math.min((i-a+B)%B,(a-i+B)%B);if(dist>=3&&(b2<0||w[i]>w[b2]))b2=i}
      const h1=Math.round(hs[a]/w[a]),h2=b2>=0&&w[b2]>w[a]*.15?Math.round(hs[b2]/w[b2]):(h1+40)%360;
      setTheme(h1,h2);
    }catch(e){setTheme((id*47)%360,(id*47+40)%360)}
  };
  im.src=url;
}
// Re-theme only when the shown creature or its sprite changed
export function applyTheme(id){
  const u=getSprite(id),tk=id+(u?'s'+u:'p');
  if(tk!==themeKey){themeKey=tk;u?themeFromSprite(u,id):setTheme((id*47)%360,(id*47+40)%360)}
}
