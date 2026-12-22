'use strict';
const $=s=>document.querySelector(s);
function el(t,v=''){const x=document.createElement(t);x.textContent=v;return x}
function link(h,t){const a=el('a',t);a.href=h;a.target='_blank';a.rel='noopener noreferrer';return a}
const yp=(x,y)=>'https://yandex.ru/map-widget/v1/?panorama%5Bpoint%5D='+x+'%2C'+y+'&panorama%5Bdirection%5D=0%2C0&panorama%5Bspan%5D=120%2C60&lang=ru_RU';
const shots=[
 {id:'geo',title:'Геолокация с воздуха',kind:'Сфера 360° · 2021',by:'Съёмка Евгения, TrueVirtualTours, 9 июня 2021.',desc:'Общий вид рядом с зеркальным арт-объектом. Перетащите изображение, чтобы повернуться вокруг точки съёмки.',url:'https://truevirtualtours.com/panorama/51785/360view',source:'https://truevirtualtours.com/ru/panorama/p-1623267510316',bg:'media/hero.jpg',mode:'sphere'},
 {id:'arena',title:'Над стадионом',kind:'Сфера 360° · 2021',by:'Съёмка Евгения, TrueVirtualTours, 17 июня 2021.',desc:'Высокая точка над стадионом. В панораме можно искать очертания ранней части парка.',url:'https://truevirtualtours.com/panorama/52109/360view',source:'https://truevirtualtours.com/ru/panorama/p-1623960249618',bg:'media/hero.jpg',mode:'sphere'},
 {id:'amphi',title:'Амфитеатр с дорожки',kind:'Панорама · Яндекс',by:'Яндекс Панорамы. Дата съёмки указана в плеере, если доступна.',desc:'Наземный взгляд на амфитеатр и соседние дорожки.',url:yp('39.034964','45.04173'),source:'https://yandex.ru/maps/?panorama%5Bpoint%5D=39.034964%2C45.04173&panorama%5Bdirection%5D=0%2C0&ll=39.034964%2C45.04173&z=17',bg:'media/amphi.jpg',mode:'embed'},
 {id:'pyramid',title:'Пирамида',kind:'Панорама · Яндекс',by:'Яндекс Панорамы. Дата съёмки указана в плеере, если доступна.',desc:'Повернитесь на дорожке возле Пирамиды.',url:yp('39.033579','45.041317'),source:'https://yandex.ru/maps/?panorama%5Bpoint%5D=39.033579%2C45.041317&panorama%5Bdirection%5D=0%2C0&ll=39.033579%2C45.041317&z=17',bg:'media/hero.jpg',mode:'embed'},
 {id:'rabbit',title:'Кроличья нора',kind:'Видео · 2026',by:'Публичный ролик автора на Rutube, декабрь 2026.',desc:'Запись прогулки по тоннелю. Отдельный интерактивный режим этой записи не подтверждён.',url:'https://rutube.ru/play/embed/9bbc8d38fedae2caf706cb0087b32605/',source:'https://rutube.ru/video/9bbc8d38fedae2caf706cb0087b32605/',bg:'media/clouds.jpg',mode:'embed'},
 {id:'japan',title:'Японский сад у воды',kind:'Широкое фото · 2024',by:'Andrew Butko · Wikimedia Commons · CC BY-SA 4.0. Уменьшена копия.',desc:'Панорамная фотография пруда, моста и павильонов. Это широкий снимок, а не круговой обзор.',url:'media/japan-wide.jpg',source:'https://commons.wikimedia.org/wiki/File:2024-06-07._Краснодар._Парк_Галицкого._Панорама_Японского_сада.jpg',license:'https://creativecommons.org/licenses/by-sa/4.0/',mode:'photo'},
 {id:'clouds',title:'Парк Облаков сверху',kind:'Аэрофото · 2026',by:'Victor733 · Wikimedia Commons · CC BY-SA 4.0. Уменьшена копия.',desc:'Парк Облаков слева; справа виден стадион Академии ФК «Краснодар».',url:'media/clouds.jpg',source:'https://commons.wikimedia.org/wiki/File:Вид_на_Парк_Облаков_и_Стадион_академии_ФК_«Краснодар».jpg',license:'https://creativecommons.org/licenses/by-sa/4.0/',mode:'photo'}
];
function scene(id){
 const item=shots.find(x=>x.id===id)||shots[0], stage=$('#stage'), notes=$('#scene-notes');
 stage.replaceChildren();notes.replaceChildren(el('p',item.kind),el('h3',item.title),el('p',item.desc),el('p',item.by));
 notes.append(link(item.source,'Открыть источник'));
 if(item.license)notes.append(link(item.license,'Лицензия'));
 for(const b of document.querySelectorAll('[data-scene]'))b.setAttribute('aria-pressed',String(b.dataset.scene===item.id));
 if(item.mode==='photo'){const i=el('img');i.src=item.url;i.alt=item.title;i.className='wide-photo';stage.append(i);return}
 const i=el('img');i.alt='';i.src=item.bg;i.className='scene-backdrop';const b=el('button',item.mode==='sphere'?'Загрузить панораму 360°':'Открыть встроенный просмотр');b.className='start-scene';
 b.addEventListener('click',()=>{const f=el('iframe');f.src=item.url;f.title=item.title;f.allow='accelerometer; gyroscope; xr-spatial-tracking; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';stage.replaceChildren(f)});
 stage.append(i,b);
}
for(const s of shots){const b=el('button');b.dataset.scene=s.id;b.append(el('span',s.title),el('small',s.kind)); b.addEventListener('click',()=>scene(s.id));$('#scenes').append(b)}
const query=new URL(location.href).searchParams;scene(query.get('scene'));
const sel=$('#ar-select'), start=$('#ar-start'), gps=$('#ar-gps'), stop=$('#ar-stop'), video=$('#camera');
let points=[],target=null,stream=null,watch=null,loc=null,head=null,attempt=0,running=false;
function choose(){
 target=points.find(p=>p.id===sel.value)||null;
 start.disabled=!target||!navigator.mediaDevices?.getUserMedia;gps.disabled=!target||!navigator.geolocation;
 $('#ar-target').textContent=target?.title||'Выберите место';$('#ar-map-link').href=target?'./index.html?place='+encodeURIComponent(target.id)+'#map':'./index.html#map';
 draw();
}
sel.addEventListener('change',choose);
window.ParkPublic.targets().then(data=>{
 points=data.filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng));sel.replaceChildren();
 for(const zone of [...new Set(points.map(p=>p.zone))]){const g=el('optgroup');g.label=zone;for(const p of points.filter(p=>p.zone===zone)){const o=el('option',p.title);o.value=p.id;g.append(o)}sel.append(g)}
 sel.value=(points.find(p=>p.id===query.get('to'))||points.find(p=>p.id==='art-obekt-amfiteatr')||points[0])?.id||'';choose();
}).catch(()=>$('#ar-instructions').textContent='Список целей не загрузился. Откройте карту или перезагрузите страницу.');
const rad=x=>x*Math.PI/180;
function bearing(lat,lon,lat2,lon2){
 const a=rad(lat),b=rad(lat2),dy=b-a,dx=rad(lon2-lon);
 const s=Math.sin(dy/2)**2+Math.cos(a)*Math.cos(b)*Math.sin(dx/2)**2;
 return {meters:12742000*Math.asin(Math.sqrt(Math.min(1,s))),angle:(Math.atan2(Math.sin(dx)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dx))*180/Math.PI+360)%360};
}
function draw(){
 const arrow=$('#bearing-arrow');
 if(!running||!loc||!target){arrow.hidden=true;$('#ar-signal').textContent=running?'Ожидаю геолокацию…':'Камера и геолокация выключены';return}
 const b=bearing(loc.latitude,loc.longitude,target.lat,target.lng);
 const good=Number.isFinite(head)&&loc.accuracy<=75&&b.meters>loc.accuracy;
 arrow.hidden=!good;if(good)arrow.style.transform='rotate('+(((b.angle-head+540)%360)-180)+'deg)';
 const dist=b.meters>=1000?(b.meters/1000).toLocaleString('ru',{maximumFractionDigits:1})+' км':Math.round(b.meters)+' м';
 $('#ar-signal').textContent='По прямой: '+dist+' · '+Math.round(b.angle)+'°'+(Number.isFinite(loc.accuracy)?' · GPS ±'+Math.round(loc.accuracy)+' м':'')+(!good?' · без стрелки':'');
}
function orientation(ev){
 if(!running)return;const c=ev.webkitCompassHeading;
 if(Number.isFinite(c)&&!(Number.isFinite(ev.webkitCompassAccuracy)&&ev.webkitCompassAccuracy<0)){head=c;}
 else if(ev.absolute&&Number.isFinite(ev.alpha)){head=(360-ev.alpha+(screen.orientation?.angle||0)+360)%360}
 else return;
 draw();
}
function end(){
 attempt++;running=false;loc=null;head=null;
 if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null}
 for(const t of stream?.getTracks()||[])t.stop();
 stream=null;video.srcObject=null;video.hidden=true;
 window.removeEventListener('deviceorientationabsolute',orientation);window.removeEventListener('deviceorientation',orientation);
 stop.hidden=true;draw();choose();
}
function begin(withCamera){
 end();if(!target)return;const gen=attempt;
 if(!navigator.geolocation){$('#ar-instructions').textContent='Геолокация в этом браузере недоступна.';return}
 running=true;start.disabled=true;gps.disabled=true;stop.hidden=false;
 $('#ar-instructions').textContent='Разрешите геолокацию, чтобы рассчитать расстояние.';draw();
 let permission;try{const D=window.DeviceOrientationEvent;if(typeof D?.requestPermission==='function')permission=D.requestPermission();else permission=Promise.resolve('granted')}catch{permission=Promise.resolve('denied')}
 Promise.resolve(permission).then(v=>{if(v==='granted'&&gen===attempt){window.addEventListener('deviceorientationabsolute',orientation,{passive:true});window.addEventListener('deviceorientation',orientation,{passive:true})}}).catch(()=>{});
 watch=navigator.geolocation.watchPosition(p=>{if(gen!==attempt)return;loc=p.coords;draw();$('#ar-instructions').textContent='Азимут по прямой. Для прохода ориентируйтесь на дорожки и указатели парка.'},er=>{if(gen!==attempt)return;$('#ar-instructions').textContent=er.code===1?'Браузер не получил доступа к геолокации. Вместо стрелки откройте карту.':'Не удалось определить положение. Попробуйте под открытым небом или откройте карту.';$('#ar-signal').textContent='Геолокация недоступна'},{enableHighAccuracy:true,maximumAge:4000,timeout:18000});
 if(withCamera&&navigator.mediaDevices?.getUserMedia)navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false}).then(m=>{if(gen!==attempt){m.getTracks().forEach(t=>t.stop());return}stream=m;video.srcObject=m;video.hidden=false;video.play().catch(()=>{})}).catch(()=>{if(gen===attempt)$('#ar-instructions').textContent='Камера недоступна. Азимут и расстояние можно смотреть без неё.'});
}
start.addEventListener('click',()=>begin(true));gps.addEventListener('click',()=>begin(false));stop.addEventListener('click',end);window.addEventListener('pagehide',end);

