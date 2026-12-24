(()=>{'use strict';
if(new URLSearchParams(location.search).get('view')!=='mira')return;
const scene=document.getElementById('scene');if(!scene)return;
const stage=document.createElement('section');stage.setAttribute('aria-label','Игровой экран Миры');stage.style.cssText='position:relative;z-index:6;display:grid;justify-items:center;gap:8px;background:#241e22;color:#fff;padding:12px;border-radius:12px;margin:8px auto;max-width:720px';
const input=document.createElement('input');input.type='file';input.multiple=true;input.accept='image/webp';input.setAttribute('aria-label','Загрузить распакованные ресурсы Миры');
const image=document.createElement('img');image.alt='Мира AV-01';image.hidden=true;image.style.cssText='max-width:100%;max-height:45vh;object-fit:contain';
const status=document.createElement('p');status.textContent='Распакуйте ZIP и выберите семь WebP файлов';
const views=[['Полный рост','Mira_front.webp'],['¾','Mira_three_quarter.webp'],['Сбоку','Mira_side.webp'],['Сзади ¾','Mira_rear_three_quarter.webp'],['Сзади','Mira_rear.webp'],['Лицо','Mira_portrait.webp'],['Глаза','Mira_eyes.webp']];
const urls=new Map();let selected=views[0][1];
const nav=document.createElement('div');nav.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:6px';
function show(){const url=urls.get(selected);image.hidden=!url;if(url)image.src=url;else image.removeAttribute('src');status.textContent=url?'Мира AV-01 · '+views.find(v=>v[1]===selected)[0]:'Загрузите '+selected;for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.file===selected));}
for(const [name,file] of views){const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.file=file;b.onclick=()=>{selected=file;show();if(file==='Mira_eyes.webp')scene.scrollIntoView({block:'nearest'});};nav.append(b);}
input.onchange=()=>{for(const f of input.files){if(!views.some(v=>v[1]===f.name)||f.type!=='image/webp'||f.size>5*1024*1024)continue;if(urls.has(f.name))URL.revokeObjectURL(urls.get(f.name));urls.set(f.name,URL.createObjectURL(f));}show();};
image.onerror=()=>{image.hidden=true;status.textContent='Не удалось прочитать выбранный кадр';};
window.addEventListener('pagehide',()=>{for(const u of urls.values())URL.revokeObjectURL(u);urls.clear();});
stage.append(nav,image,status,input);scene.insertAdjacentElement('beforebegin',stage);show();
})();