'use strict';
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const scene=[
 {name:'Парк Облаков',area:'На северо-востоке парка',pic:'clouds.jpg',alt:'Вид с воздуха на Парк Облаков и стадион Академии',credit:'Victor733 · CC BY-SA 4.0',src:'Вид_на_Парк_Облаков_и_Стадион_академии_ФК_«Краснодар».jpg',zone:'Парк Облаков',pos:'58% 58%'},
 {name:'Японский сад',area:'К востоку от основной части',pic:'japan-wide.jpg',alt:'Пруд, мост и павильоны Японского сада',credit:'Andrew Butko · CC BY-SA 4.0',src:'2024-06-07._Краснодар._Парк_Галицкого._Панорама_Японского_сада.jpg',zone:'Японский сад',pos:'48% 54%'},
 {name:'Амфитеатр',area:'Основной парк',pic:'amphi.jpg',alt:'Ступени амфитеатра парка Краснодар',credit:'Andrew Butko · CC BY-SA 4.0',src:'2024-04-10._Краснодар._Парк_Галицкого_DSC_9470.jpg',zone:'Основной парк',pos:'55% 49%'},
 {name:'Ozon Арена',area:'На западе парка',pic:'hero.jpg',alt:'Панорама парка и Ozon Арены',credit:'Olegator1984 · CC0',src:'Парк_Краснодар_(Парк_Галицкого).jpg',zone:'Футбол',pos:'57% 53%'}
];
const buttons=$$('[data-scene-main]'); const img=$('#current-scene'),gallery=$('#view-gallery'),mp=$('#entrance-map');let selected=0,seq=0;let swipe=null;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function show(index,focus=false){
 index=(index+scene.length)%scene.length;if(selected===index)return;
 selected=index;const s=scene[index], nonce=++seq;
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 if(focus)buttons[index].focus({preventScroll:true});
 const next=new Image();next.onload=()=>{if(nonce!==seq)return;img.src=next.src;img.alt=s.alt;img.style.objectPosition=s.pos;delete gallery.dataset.loading;$('#scene-title').textContent=s.name;$('#scene-region').textContent=s.area;const src=$('#scene-source');src.href='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(s.src);src.textContent=s.credit;if(!reduced.matches&&typeof img.animate==='function')img.animate([{opacity:.46,transform:'scale(1.015)'},{opacity:1,transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.2,.75,.2,1)'});};
 next.onerror=()=>{if(nonce!==seq)return;delete gallery.dataset.loading; selected=scene.findIndex(x=>x.name===$('#scene-title').textContent);if(selected<0)selected=0;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));};gallery.dataset.loading='true';next.src='media/'+s.pic;
}
buttons.forEach((b,i)=>{b.addEventListener('click',()=>show(i));b.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(i+(e.key==='ArrowLeft'?-1:1),true)}})});
gallery.addEventListener('keydown',e=>{if(e.target===gallery&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();show(selected+(e.key==='ArrowLeft'?-1:1))}});
gallery.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')swipe={x:e.clientX,y:e.clientY};},{passive:true});
gallery.addEventListener('pointerup',e=>{if(!swipe)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>56&&Math.abs(dx)>1.35*Math.abs(dy))show(selected+(dx<0?1:-1));},{passive:true});
gallery.addEventListener('pointercancel',()=>swipe=null,{passive:true});
mp.addEventListener('click',()=>{const sel=$('#point-zone');if(sel&&Array.from(sel.options).some(o=>o.value===scene[selected].zone)){sel.value=scene[selected].zone;sel.dispatchEvent(new Event('change'));}});
if(!reduced.matches&&'IntersectionObserver'in window){
 const observer=new IntersectionObserver(xs=>{for(const x of xs)if(x.isIntersecting){const h=x.target.querySelector('h2');if(h&&typeof h.animate==='function')h.animate([{opacity:.45,transform:'translateY(13px)'},{opacity:1,transform:'translateY(0)'}],{duration:510,easing:'cubic-bezier(.2,.65,.2,1)'});observer.unobserve(x.target)}},{threshold:.13});
 $$('[data-enter]').forEach(x=>observer.observe(x));
}
let saved=new Map();const key='park-private-walk-v4';let storage=true,active=null;
try{const raw=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(raw))saved=new Map(raw.filter(v=>Array.isArray(v)&&typeof v[0]==='string'&&typeof v[1]==='string'));}catch{storage=false}
function persist(){try{localStorage.setItem(key,JSON.stringify([...saved]));}catch{storage=false;}}
function list(){
 const root=$('#walk-points');root.replaceChildren();$('#walk-count').textContent=saved.size?'Сохранено: '+saved.size:'';
 $('#walk-empty').hidden=Boolean(saved.size);
 for(const [id,name] of saved){const it=document.createElement('li'),open=document.createElement('button'),del=document.createElement('button');open.textContent=name;open.type='button';open.className='walk-open';open.onclick=()=>{window.dispatchEvent(new CustomEvent('park:show-place',{detail:id}));$('#map').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})};del.type='button';del.textContent='Убрать';del.className='walk-delete';del.setAttribute('aria-label','Убрать '+name+' из списка прогулки');del.onclick=()=>{saved.delete(id);persist();list();sync();root.querySelector('button')?.focus()};it.append(open,del);root.append(it);}if(!storage)$('#walk-count').textContent='Список доступен до перезагрузки';
}
function sync(){
 if(!active)return;const det=$('#place-detail');det.querySelector('[data-save-walk]')?.remove();
 const b=document.createElement('button');b.type='button';b.dataset.saveWalk='true';b.className='save-walk';
 function label(){b.setAttribute('aria-pressed',String(saved.has(active.id)));b.textContent=saved.has(active.id)?'В списке прогулки':'Добавить в прогулку';}
 label();b.onclick=()=>{if(!saved.delete(active.id))saved.set(active.id,active.title);persist();list();label()};det.append(b);
}
window.addEventListener('park:detail-rendered',ev=>{active=ev.detail;sync()});list();
})();

