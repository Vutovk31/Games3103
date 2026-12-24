(()=>{'use strict';
if(new URLSearchParams(location.search).get('character')!=='mira')return;
const panel=document.createElement('aside');
panel.setAttribute('aria-label','Мира AV-01');
panel.style.cssText='position:fixed;right:12px;top:12px;width:min(24vw,180px);z-index:20;background:#241b20;color:white;border-radius:12px;padding:8px;box-shadow:0 4px 18px #0005';
const label=document.createElement('strong');label.textContent='Мира · AV-01';
const image=document.createElement('img');image.alt='Портрет Миры';image.hidden=true;image.style.cssText='width:100%;border-radius:8px;display:block';
const status=document.createElement('p');status.textContent='Выберите локальный портрет Миры';
const input=document.createElement('input');input.type='file';input.accept='image/webp,image/png,image/jpeg';input.setAttribute('aria-label','Локальный портрет Миры');input.style.width='100%';
const close=document.createElement('button');close.textContent='Закрыть';
let url=null;
function release(){if(url)URL.revokeObjectURL(url);url=null;}
input.addEventListener('change',()=>{const f=input.files[0];if(!f)return;if(!['image/webp','image/png','image/jpeg'].includes(f.type)||f.size>5*1024*1024){status.textContent='Недопустимый формат или размер';return;}release();url=URL.createObjectURL(f);image.src=url;});
image.addEventListener('load',()=>{image.hidden=false;status.textContent='Локальный портрет';if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&image.animate)image.animate([{transform:'scale(.98)'},{transform:'scale(1)'}],{duration:240});});
image.addEventListener('error',()=>{image.hidden=true;status.textContent='Не удалось загрузить портрет';release();});
close.addEventListener('click',()=>{release();panel.remove();});
panel.append(label,image,status,input,close);document.body.append(panel);
})();
