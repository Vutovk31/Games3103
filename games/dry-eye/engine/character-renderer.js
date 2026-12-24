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
let url=null, closed=false, animations=[];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function stop(){animations.forEach(a=>a.cancel());animations=[];}
function animate(){stop();if(closed||image.hidden||motion.matches||!image.animate)return;animations.push(image.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-1px) scale(1.015)'},{transform:'translateY(0) scale(1)'}],{duration:4600,iterations:Infinity,easing:'ease-in-out'}));animations.push(image.animate([{filter:'brightness(1)'},{filter:'brightness(1.045)'},{filter:'brightness(1)'}],{duration:7100,iterations:Infinity,easing:'ease-in-out'}));}
motion.addEventListener('change',animate);
function release(){if(url)URL.revokeObjectURL(url);url=null;}
input.addEventListener('change',()=>{const f=input.files[0];if(!f)return;if(!['image/webp','image/png','image/jpeg'].includes(f.type)||f.size>5*1024*1024){status.textContent='Недопустимый формат или размер';return;}stop();release();url=URL.createObjectURL(f);image.src=url;});
image.addEventListener('load',()=>{image.hidden=false;status.textContent=url?'Локальный портрет':'Мира AV-01';animate();});
image.addEventListener('error',()=>{stop();image.hidden=true;status.textContent=url?'Не удалось загрузить портрет':'Выберите локальный портрет Миры';release();});
close.addEventListener('click',()=>{closed=true;stop();motion.removeEventListener('change',animate);release();panel.remove();});
const condition=document.createElement('p');condition.setAttribute('aria-live','off');condition.style.cssText='font:12px system-ui;margin:4px 0';
const focus=document.createElement('button');focus.textContent='К глазам';focus.onclick=()=>{document.getElementById('scene')?.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});document.getElementById('blink')?.focus({preventScroll:true});};
function sync(){const d=document.getElementById('tear-film-status')?.dataset;if(!d||d.wet===undefined)return;const value='Влага '+d.wet+'% · Плёнка '+d.stability+'% · Раздражение '+d.irritation+'%';if(condition.textContent!==value)condition.textContent=value;const wet=Number(d.wet),irritation=Number(d.irritation),stability=Number(d.stability);const mood=irritation>=40||wet<25?'discomfort':stability<65?'dry':'comfortable';panel.dataset.condition=mood;condition.style.color=mood==='discomfort'?'#ffad99':mood==='dry'?'#ffe0a3':'#b9efcf';label.textContent='Мира · AV-01 · '+(mood==='discomfort'?'Дискомфорт':mood==='dry'?'Сухость':'Комфорт');}
const observer=new MutationObserver(sync);const source=document.getElementById('tear-film-status');if(source)observer.observe(source,{attributes:true,attributeFilter:['data-wet','data-stability','data-irritation']});sync();
close.addEventListener('click',()=>observer.disconnect());
panel.append(label,image,status,condition,focus,input,close);document.body.append(panel);
// Only a same-origin, explicitly deployed asset is eligible for automatic loading.
if(location.protocol==='https:'||location.protocol==='http:')image.src=new URL('assets/Mira_AV01_portrait.webp',location.href).href;
})();
