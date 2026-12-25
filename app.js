'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const pad=n=>String(n).padStart(2,'0');
function picture(s){return s}
const file=n=>typeof n==='string'?picture('img/'+n):picture('img/'+n+([4,10,12,13,18,20,21].includes(n)?'.jpg':'.webp'));
const names=['','Комната с телевизором','Спальня','Спальня с креслами','Комната с диваном','Кухня','Обеденный стол на кухне','Завтрак у окна','Санузел','Ванная со стиральной машиной','Прихожая','Фасад дома','Ольховая, 18','Двор вечером','Терраса','Мангальная зона','Участок','Предгорья Адыгеи','Бассейны','Лесной водопад','Термальные источники','Горная река','Водные горки','Мангал','Вокруг дома','Вид на террасу','Зеркало в ванной','Спальня','Двуспальная кровать','Ворота','Ольховая, 18','Закат в Тульском','Терраса','Двор','Подвесное кресло','Вечер на террасе','Прихожая'];
$$('[data-map]').forEach(a=>a.href='https://yandex.ru/maps/org/gostevoy_dom_na_olkhovoy/165255008317/?ll=40.179837%2C44.526167&z=16');
$$('[data-avito]').forEach(a=>a.href='https://www.avito.ru/tulskiy/doma_dachi_kottedzhi/2-k._dom_60_m_2283776657');
function controls(id,fn){
 const box=$(id);box.classList.add('controls');
 for(const d of [-1,1]){
  const el=document.createElement('button');
  el.className='round';el.setAttribute('aria-label',d<0?'Назад':'Вперёд');
  el.innerHTML='<svg><use href="#arrow"/></svg>';el.onclick=()=>fn(d);box.append(el);
 }
}
function swipe(el,fn){
 let point;
 el.addEventListener('touchcancel',()=>point=null,{passive:true});
 el.addEventListener('touchstart',e=>point=e.touches.length===1?e.touches[0]:null,{passive:true});
 el.addEventListener('touchend',e=>{
  if(!point)return;
  if(e.touches.length||!e.changedTouches.length){point=null;return}
  const dx=point.clientX-e.changedTouches[0].clientX,dy=point.clientY-e.changedTouches[0].clientY;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)fn(Math.sign(dx));
  point=null;
 },{passive:true});
}
const header=$('header'), burger=$('#burger');
function menu(on){
 header.classList.toggle('open',on);
 burger.setAttribute('aria-expanded',on);
 burger.setAttribute('aria-label',on?'Закрыть меню':'Меню')
}
matchMedia('(max-width:960px)').addEventListener('change',()=>menu(false));
burger.onclick=()=>menu(!header.classList.contains('open'));
$$('header a').forEach(el=>el.addEventListener('click',()=>menu(false)));
document.addEventListener('click',e=>{if(!header.contains(e.target))menu(false)});
const slides=[0,32,27,25,33];
let slide=0;
function moveHero(d){
 slide=(slide+d+slides.length)%slides.length;
 const next=$('.scene img:not(.active)'),prev=$('.scene .active'),n=slides[slide];
 next.onload=()=>{
  prev.classList.remove('active');next.classList.add('active');
  $('.scene').classList.toggle('deep',!!n);
 };
 next.alt=names[n]||'Иллюстрация горного пейзажа Адыгеи';
 next.src=n?file(n):picture('img/adygea.webp');
 $('#current').textContent=pad(slide+1);$('.meter').style.setProperty('--pos',(slide+1)*20+'%');
}
controls('#heroNav',moveHero);swipe($('.stage'),moveHero);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),topSection=$('#top'),panorama=$('.panorama img');
const clamp=n=>Math.min(1,Math.max(0,n));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.remove('waiting');observer.unobserve(e.target)}
}),{threshold:.08});
$$('.reveal').forEach(el=>{el.classList.add('waiting');observer.observe(el)});
const groups={'Комнаты':[27,28,25,4,1,3,2],'Кухня':[6,7,5],'Санузел':[26,8,9],'Прихожая':[36,10],'Фасад и двор':[32,34,33,35,29,30,31,15,16,23,13,14,24,11,12],'Окрестности':[21,19,17,20,18,22]};
const photos=$('.photos'),viewer=$('#viewer'),grid=$('#grid'),zoom=$('#zoom');
let currentList=groups['Комнаты'],index=0,largeIndex=0,largeList=[],backToGrid=false;
function imageBtn(n,fn){
 const btn=document.createElement('button'),img=new Image();
 img.loading='lazy';img.src=file(n);img.alt=names[n];btn.append(img);btn.classList.toggle("portrait",[5,7,8,9,23,26,28,31,34,35,36].includes(n));btn.onclick=fn;
 return btn;
}
function renderPhotos(){
 photos.replaceChildren();
 for(let i=0;i<Math.min(3,currentList.length);i++){
  const k=(index+i)%currentList.length;
  photos.append(imageBtn(currentList[k],()=>openLarge(currentList,k,false)));
 }
 $('#photoTitle').textContent=names[currentList[index]]+' · '+(index+1)+' / '+currentList.length;
 $('#photoNav').hidden=currentList.length<2;
}
function changePhoto(d){index=(index+d+currentList.length)%currentList.length;renderPhotos()}
controls('#photoNav',changePhoto);swipe(photos,changePhoto);
for(const [title,items] of Object.entries(groups)){
 const btn=document.createElement('button');btn.textContent=title;
 btn.onclick=()=>{
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  currentList=items;index=0;renderPhotos();
 };
 $('.filters').append(btn);
}
$('.filters button').click();
function showGrid(){
 grid.hidden=false;zoom.hidden=true;grid.replaceChildren();
 const all=Object.values(groups).flat();
 all.forEach((n,i)=>grid.append(imageBtn(n,()=>openLarge(all,i,true))));
 $('#toGrid').hidden=true;if(!viewer.open)viewer.showModal();viewer.scrollTop=0;
}
$('#all').onclick=showGrid;
function openLarge(items,i,fromGrid){
 largeList=items;largeIndex=i;backToGrid=fromGrid;grid.hidden=true;zoom.hidden=false;
 if(!viewer.open)viewer.showModal();
 $('#toGrid').hidden=typeof items[i]==='string';viewer.scrollTop=0;changeLarge(0);
}
function changeLarge(d){
 largeIndex=(largeIndex+d+largeList.length)%largeList.length;
 const n=largeList[largeIndex],im=$('#zoom img');im.classList.remove("enlarged");im.style.transformOrigin="center";im.src=file(n);im.alt=names[n];$('.backdrop').style.backgroundImage='url("'+im.src+'")';
 $('#counter').textContent=names[n]+' · '+(largeIndex+1)+' / '+largeList.length;
 $('#zoomNav').hidden=largeList.length<2;
}
controls('#zoomNav',changeLarge);swipe(zoom,changeLarge);
$('#toGrid').onclick=showGrid;
$('#zoom img').onclick=e=>e.target.classList.toggle('enlarged');
function closeDialog(dialog){dialog.close()}
$$('dialog').forEach(dialog=>{
 dialog.querySelector('.close').onclick=()=>closeDialog(dialog);
 dialog.oncancel=e=>{e.preventDefault();closeDialog(dialog)};
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(dialog===viewer||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(dialog)}};
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('open')){menu(false);burger.focus({preventScroll:true})}
 if(viewer.open&&!zoom.hidden&&['ArrowLeft','ArrowRight'].includes(e.key))changeLarge(e.key==='ArrowRight'?1:-1);
});

const reviews=[
 ['Очень уютно, как у себя дома. Фото полностью соответствуют.','Наталья С.','Яндекс Карты · 2 ноября'],
 ['Хозяева подробно отвечают на вопросы, всегда на связи…','Оксана К.','Яндекс Карты · 8 сентября'],
 ['Везде чисто и уютно.','Лариса З.','Яндекс Карты · 14 сентября'],
 ['Андрей и Надежда встретили очень душевно. Всё чисто, есть всё для комфортного проживания. До термальных источников рукой подать.','Максим','январь 2026'],
 ['Отдыхали с собакой — приняли отлично, за небольшую доплату. Дом просторный, собака бегала по участку. До Псыгупс дошли пешком за 15 минут.','Анна','ноябрь 2025'],
 ['Приезжали на новогодние праздники. Дом тёплый, уютный, всё работало. Мангал на улице — огромный плюс. Хозяева всегда на связи.','Сергей и Ольга','январь 2026'],
 ['Всё соответствует фото и описанию. Чистое постельное белье, полотенца, средства гигиены — всё как в хорошем отеле. Wi-Fi работает отлично.','Дмитрий','октябрь 2025'],
 ['Отличное место для семейного отдыха. Чисто, уютно, есть терраса. Рядом лес, дышится легко. Обязательно вернёмся!','Елена','декабрь 2025'],
 ['Второй раз приезжаем и точно вернёмся ещё. Тихое место, свежий воздух, рядом лес. Идеально, чтобы отдохнуть от городской суеты. Спасибо хозяевам!','Ирина и Павел','сентябрь 2025'],
 ['Очень понравилось! Домик замечательный, расположен в тихом месте, оснащён всем необходимым. Удобные кровати и самое главное — тишина.','Гость','февраль 2026']
];
let rev=0;
function sizeReviews(){
 const box=$(".review"),probe=document.createElement("div");probe.className="review measuring";probe.setAttribute("aria-hidden","true");probe.style.width=box.clientWidth+"px";
 probe.innerHTML="<blockquote></blockquote><p></p>";box.after(probe);let h=0;
 reviews.forEach(([q,n,date],i)=>{probe.firstChild.textContent="«"+q+"»";probe.lastChild.textContent=n+" · "+date+(i>2?" · С сайта дома":"");h=Math.max(h,probe.offsetHeight)});
 probe.remove();box.style.setProperty("--reviewHeight",h+"px");
}
let rw=innerWidth;addEventListener("resize",()=>{if(innerWidth!==rw){rw=innerWidth;sizeReviews()}});
function readReview(d){
 rev=(rev+d+reviews.length)%reviews.length;
 const [quote,name,date]=reviews[rev];
 $('blockquote').textContent='«'+quote+'»';$('#author').textContent=name+' · '+date+(rev>2?' · С сайта дома':'');$('#reviewCount').textContent=(rev+1)+' / '+reviews.length;
 if(!reduced.matches)$('.review').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:420});
}
controls('#reviewNav',readReview);swipe($('.review'),readReview);readReview(0);

const trips=[["Хаджохская теснина","44.284986,40.175386",30,"34 мин","В Каменномостском река Белая сжимается между скалами. Со смотровых площадок можно увидеть изгибы каньона.","https://hotelabago.ru/khadzhokhskaya-tesnina"],["Водопады Руфабго","44.270256,40.187715",32,"35 мин","Перейдите по мосту через Белую и пройдите вверх по ручью до водопада Сердце Руфабго.","https://tripomatic.com/ru/poi/serdce-rufabgo-poi%3A17322107"],["Савранская канатная дорога","44.250534,40.205195",36,"38 мин","Из Даховской кресельная дорога поднимается на хребет Уна-Коз. Сверху видна вся долина.","https://nashaplaneta.net/europe/russia/adygea-dostoprimechatelnosti-dahovskaya-kanatnaya-doroga"],["Большая Азишская пещера","44.12145,40.02882",61,"1 ч 9 мин","По дороге к плато остановитесь у пещеры. Под землёй прохладно даже летом, пригодится куртка.","https://rus.team/landmarks/bolshaya-azishskaya-peshchera"],["Рафтинг по Белой","44.247867,40.198620",35,"38 мин","Сплав у Даховской. Маршрут ведёт к месту встречи у моста. Перед поездкой уточните точку сбора у организатора.","https://xn--80addc3cdol2af3d.xn--p1ai/%D1%80%D0%B0%D1%84%D1%82%D0%B8%D0%BD%D0%B3-%D0%B0%D0%B4%D1%8B%D0%B3%D0%B5%D1%8F"],["Плато Лаго-Наки","44.0766768,40.0116093",67,"1 ч 12 мин","Дорога к альпийским лугам через Даховскую. Конечная точка маршрута — КПП заповедника.","https://vadygee.ru/objects/144/"]];
$('#zoom img').addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.target.classList.contains('enlarged')){
 const r=$('#zoom').getBoundingClientRect();e.target.style.transformOrigin=clamp((e.clientX-r.left)/r.width)*100+'% '+clamp((e.clientY-r.top)/(r.height-70))*100+'%';
}});
const mapFigure=$('.map');
mapFigure.insertAdjacentHTML('beforebegin','<div class="walk"><span>Дом</span><svg viewBox="0 0 230 46" aria-hidden="true"><circle cx="6" cy="33" r="4"/><path pathLength="1" d="M10 33C54 33 44 6 85 6S145 60 181 29Q203 9 219 9"/><circle cx="224" cy="9" r="4"/></svg><span>Псыгупс</span><small>1 км · 15 минут пешком</small></div>');
mapFigure.prepend($('.walk'));
// The only moving pieces in the drive are a pre-rendered panorama and the car.
const stage=$('.stage'),intro=$('.intro'),base=$('.base'),horizon=$('.horizon'),land=$('.land');
const driveText=$('.driveText'),foot=$('.driveFoot'),leg=$('.leg'),arrive=$('.arrive');
const car=$('.tripScene .motor'),topWheels=car.querySelectorAll('i');
const tripZone=$('#trips'),roadbook=$('.roadbook'),trackway=$('.trackway'),completed=$('.trackDone');
const mobileDock=$('.dock'),booking=$('#booking'),route=$('#route'),mapBox=$('.map'),springs=$('#springs');
const small=matchMedia('(max-width:700px)');
const fade=(el,v)=>{const a=clamp(v).toFixed(3);if(el.style.opacity!==a)el.style.opacity=a};
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const toggleInert=(el,v)=>{if(el.inert!==v)el.inert=v};
function roll(node,wheels,x,y,dist){
 node.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
 for(const w of wheels)w.style.transform='rotate('+dist.toFixed(1)+'deg)';
}
let span,roadSpan,travel,landHeight,carWidth,viewport,queued=false,prevP=-1,prevT=-1;

// The painted road and car use the same cubic curves. Sample only when layout changes.
const atlas=$('.atlas'),rover=$('#rover'),launch=$('.launch'),skyline=$('#skyline');
const chapters=['about','gallery','booking','springs','trips','reviews','faq','route'].map(id=>$('#'+id));
const signs=['На Ольховой','Фотографии','Выбрать даты','Псыгупс','К горам','Отзывы гостей','Перед поездкой','Ольховая, 18'];
const terrain=file('forest.webp');
atlas.style.setProperty('--forest','url("'+terrain+'")');
const createTag=(name,text)=>{const a=document.createElement('div');a.className=name;if(text)a.textContent=text;return a};
const strips=chapters.map((el,i)=>{
 const left=!!(i%2);
 const bend=i?createTag('bend '+(left?'west':'east')):launch;
 if(i)el.before(bend);
 bend.setAttribute('aria-hidden','true');
 const way=createTag('lane '+(left?'west':'east'));
 way.setAttribute('aria-hidden','true');el.before(way);
 el.classList.add('chapter',left?'west':'east');
 if([0,2,4,5,7].includes(i))bend.append(createTag('creek'));
 if([0,3,7].includes(i))bend.append(createTag('lot'));
 const badge=createTag('roadSign');
 badge.append(createTag('plate',i===0?'Посёлок Тульский':'Остановка '+pad(i+1)),createTag('arrowBoard',signs[i]));
 bend.append(badge);
 if(i===4){
  for(let k=0;k<6;k++){
   const flag=createTag('mile',pad(k+1));flag.style.top=(10+16*k)+'%';way.append(flag)
  }
 }
 return {bend,way,el,left}
});
sizeReviews();
const launchTitle=$('.launch .roadSign');
atlas.style.setProperty('--creek','url("'+file('river.webp')+'")');
atlas.style.setProperty('--house','url("'+file('villa.webp')+'")');
atlas.style.setProperty('--pool','url("'+file('pool.webp')+'")');
let pathPieces=[],atlasY=0,roadWidth=0,flyY=0,headX=0,flyH=0,ending=0,roadStart=0;
function buildRoad(){
 const w=viewport,unit=parseFloat(getComputedStyle(strips[0].way).width);
 const start=atlas.getBoundingClientRect().top+scrollY;
 const compact=w<701;
 roadWidth=Math.min(unit*(compact?.56:.41),compact?40:76);
 const r=unit*.50,l=w-r,peak=stage.clientHeight;
 const dims=strips.map(({el,bend,left,way})=>{
  const box=el.getBoundingClientRect(),h=box.height;
  return {y:box.top+scrollY-start,h,turn:bend.getBoundingClientRect().height,el,bend,left,way}
 });
 const factor=compact?.135:.208;
 pathPieces=[];atlasY=start;flyH=peak;flyY=peak*.55;
 headX=w*(compact?.50:.59);roadStart=start-peak+flyY;
 // Static SVGs stay local to each turn. No viewport-sized canvas is repainted.
 function draw(layer,top,height,originX,width,x0,y0,segments,park=false){
  let x=x0,y=y0,d='M'+(x0-originX)+' '+y0;
  let samples=[],length=0;
  const add=(a,b)=>{
   if(samples.length)length+=Math.hypot(a-x,b-y);
   samples.push({x:a,y:b+top+start,len:length});x=a;y=b
  };
  if(layer===launch)d='M-10 '+y0+' H'+x0;
  add(x0,y0);
  for(const [a,b,c,e,X,Y] of segments){
   const u=x,v=y;
   d+=' C'+[a-originX,b,c-originX,e,X-originX,Y].join(' ');
   for(let j=1;j<=90;j++){
    const t=j/90,s=1-t;
    add(u*s*s*s+3*a*t*s*s+3*c*t*t*s+X*t*t*t,v*s*s*s+3*b*t*s*s+3*e*t*t*s+Y*t*t*t);
   }
  }
  pathPieces.push({samples,length,min:samples[0].y,max:samples.at(-1).y});
  let svg=layer.querySelector('svg');
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');layer.append(svg)}
  svg.setAttribute('viewBox','0 0 '+width+' '+height);
  const W=roadWidth;
  const strokes=[[1.66,'#192e2480'],[1.43,'#69704b'],[1.26,'#b19369'],[1.16,'#303635'],[1.05,'#ead2a3'],[1,'#444947'],[.76,'#3b403e'],[.031,'#eeddb7']];
  svg.innerHTML=strokes.map(([size,color],i)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+(W*size)+'" '+(i===7?'stroke-dasharray="'+W*.42+' '+W*.41+'"':'')+'/>').join('')+(park?'<circle cx="'+(x-originX)+'" cy="'+y+'" r="'+W*.87+'" fill="#444947" stroke="#f1dbab" stroke-width="2"/>':'');
 }
 dims.forEach(({y,h,turn,bend,way,left,el},i)=>{
  let A=left?r:l,B=left?l:r;
  way.style.top=y+'px';way.style.height=h+'px';
  if(i===0){
   if(!reduced.matches)draw(launch,-peak,peak,0,w,headX,flyY,[[headX+(A-headX)*.72,flyY,A,peak*.71,A,peak]]);
  }else{
   draw(bend,y-turn,turn,0,w,B,0,[[B,turn*.65,A,turn*.35,A,turn]]);
  }
  const last=i===dims.length-1,spanH=last?Math.max(h*.58,h-peak*.40):h;
  const k=Math.max(2,Math.round(spanH/(compact?270:380)));
  const anchors=Array.from({length:k+1},(_,j)=>A+(j===0||j===k?0:(j%2?1:-1)*unit*factor*(left?-1:1)));
  const parts=anchors.slice(1).map((next,j)=>[anchors[j],spanH*(j+.41)/k,next,spanH*(j+.59)/k,next,spanH*(j+1)/k]);
  draw(way,y,h,left?0:w-unit,unit,A,0,parts,last);
  if(last)ending=start+y+spanH;
  if(el===tripZone&&!compact){
   const flags=way.querySelectorAll('.mile');
   flags.forEach((f,j)=>{
    const [fx,fy]=pointAt(start+y+flyY+(.065+.87*j/5)*roadSpan);
    f.style.top=(fy-start-y)+'px';
    f.style.left=fx<A?'auto':'6%';f.style.right=fx<A?'6%':'auto';
    f.hidden=!roadSpan
   })
  }
 })
}
function pointAt(y){
 const piece=pathPieces.find(p=>p.max>=y)||pathPieces.at(-1),{min,max,length,samples}=piece;
 const d=clamp((y-min)/(max-min))*length;
 let lo=0,hi=samples.length-1;
 while(hi-lo>1){let mid=(lo+hi)>>1;if(samples[mid].len<d)lo=mid;else hi=mid}
 const a=samples[lo],b=samples[hi],t=(d-a.len)/(b.len-a.len||1);
 return [a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI];
}
function moveRover(y){
 if(reduced.matches||!pathPieces.length){rover.hidden=true;return}
 if(y<span*.80&&rover.hidden&&launch.style.opacity==='0')return;
 const rise=smooth((y/span-.806)/.151);
 const offset=Math.max(0,span-y);
 const fromY=flyH-landHeight*.207-carWidth*.255;
 const liftHeight=fromY-flyY;
 const shift=offset===0?'none':'translate3d(0,'+(-offset+liftHeight*(1-rise))+'px,0)';
 if(launch.style.transform!==shift)launch.style.transform=shift;
 const pan=rise===0?'none':'0px '+(-liftHeight*rise).toFixed(2)+'px';
 if(car.style.translate!==pan){car.style.translate=pan;land.style.translate=pan}
 fade(launch,smooth((y/span-.849)/.044));
 fade(launchTitle,smooth((y/span-.893)/.059));
 if(!rise){rover.hidden=true;return}
 const lift=smooth((y/span-.852)/.038);
 const Y=Math.min(ending,Math.max(roadStart,y+flyY));
 const [x,py,angle]=pointAt(Y);
 const size=(1-rise)*carWidth+rise*roadWidth*(small.matches?1.54:1.28);
 const cy=fromY+(py-y-offset-fromY)*rise;
 // Cross the camera directly over the luggage rack.
 if(rover.hidden)rover.hidden=false;fade(rover,lift);
 rover.style.transform='translate3d('+x+'px,'+cy+'px,0) translate(-50%,-50%) rotate('+angle+'deg) scale('+size/140+')'
}
function selectScenery(value){
 const key=value.toLowerCase().replace(/ё/g,'е').replace(/^(г\.?\s+)/,'').replace(/[^a-zа-я0-9]/g,'');
 const aliases={питер:7,спб:7,москва:0,ростов:2,мск:0};
 let index=towns.findIndex(n=>n.toLowerCase().replace(/-/g,'')===key);
 const hash=[...key].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,73);
 if(index<0)index=aliases[key]??(10+hash%3);
 const palette=['#ed994d','#efbb75','#cb8951','#e49161','#e7ba76','#ee954b','#ea8343','#a79ec4','#f39c70','#db9351'];
 skyline.src=file('depart-'+index+'.webp');
 skyline.style.transform=index<10?'none':'translateX(-'+(hash%11)+'%) scale('+(1.12+(hash%17)/100)+','+(.81+(hash%31)/100)+')';
 horizon.style.setProperty('--sun',palette[index]||'hsl('+(hash%60+5)+' 65% 67%)');
 $('#cityBoard').textContent=value;
}


const playDrive=$('#playDrive');
const pauseTour=$('#resume');
let playing=false,playFrame=0;
function playState(value){
 playing=value;pauseTour.hidden=!value||scrollY/span<.75;
 playDrive.setAttribute('aria-pressed',String(value));
 playDrive.querySelector('span').textContent=value?'Пауза':'Поехали';
}
function stopDrive(){
 if(!playing)return;
 cancelAnimationFrame(playFrame);playState(false);
 if(scrollY/span>.72)playDrive.hidden=true
}
function startDrive(){
 if(reduced.matches)return;
 if(playing){stopDrive();return}
 playState(true);
 const begin=scrollY;
 let prev,now=Math.max(.194*span,begin),rest=0;
 const breaks=chapters.flatMap(el=>{
  const y=el.getBoundingClientRect().top+scrollY;
  if(el===tripZone&&roadSpan)return order.map((_,k)=>y+roadSpan*(.065+.87*k/5));
  return y-78
 }).filter(n=>n>now+5);
 function driveFrame(ts){
  if(!playing)return;
  const dt=prev==null?0:Math.min(180,ts-prev);prev=ts;
  if(ts>rest){
   let speed=now<span?span/14800:Math.max(108,flyH*.23)/1000;
   if(now>span&&pathPieces.length){
    const piece=pathPieces.find(p=>p.max>now+flyY);
    if(piece)speed*=Math.max(.4,Math.min(1,(piece.max-piece.min)*1.3/piece.length))
   }
   now+=dt*speed;
   if(now>=breaks[0]){now=breaks.shift();rest=ts+3200}
   window.scrollTo({top:now,behavior:'instant'});
   update();
   if(now>=document.documentElement.scrollHeight-innerHeight){stopDrive();return}
  }
  playFrame=requestAnimationFrame(driveFrame)
 }
 playFrame=requestAnimationFrame(driveFrame)
}
pauseTour.onclick=stopDrive;
playDrive.onclick=startDrive;
for(const type of ['wheel','touchstart','pointerdown','keydown']){
 addEventListener(type,e=>{if(!pauseTour.contains(e.target)&&!playDrive.contains(e.target)||type==='wheel'||type==='keydown'&&!['Enter',' '].includes(e.key))stopDrive()},{passive:true})
}
document.addEventListener('visibilitychange',stopDrive);
reduced.addEventListener('change',stopDrive);

let layoutKey;
function measure(){
 viewport=stage.clientWidth;span=Math.max(1,topSection.offsetHeight-stage.clientHeight);
 landHeight=land.offsetHeight;carWidth=car.offsetWidth;
 const full=land.offsetWidth;
 travel=Math.min(full-viewport,full*.896-viewport*(small.matches?.55:.67));
 roadSpan=Math.max(0,tripZone.offsetHeight-roadbook.offsetHeight);
 const key=[viewport,span,stage.clientHeight,reduced.matches,roadSpan,...chapters.map(el=>el.getBoundingClientRect().height)].join('/');
 if(key!==layoutKey){layoutKey=key;buildRoad();prevP=prevT=-1}
 schedule();
}
function drive(p){
 p=reduced.matches?.265:clamp(p/.805);
 if(prevP===p)return;
 prevP=p;
 const landscape=smooth((p-.025)/.233),title=smooth((p-.11)/.137),home=smooth((p-.787)/.102);
 const d=clamp((p-.283)/.652),moving=d*d*(3-2*d);
 const tx=travel*moving,ty=landHeight*(1-landscape);
 const begin=viewport*.074,end=viewport*(small.matches?.50:.59)-carWidth*.5;
 const x=begin+(end-begin)*moving-(1-smooth((p-.135)/.125))*(begin+carWidth);
 land.style.transform='translate3d('+(-tx).toFixed(2)+'px,'+ty.toFixed(2)+'px,0)';
 roll(car,topWheels,x,ty,(tx+x)/carWidth*680);
 fade(horizon,landscape);fade(driveText,title);fade(foot,title);
 if(playDrive.hidden!==(p>.91))playDrive.hidden=p>.91;fade(leg,reduced.matches?1:1-home);fade(arrive,reduced.matches?0:home);
 toggleInert(leg,!reduced.matches&&home>.48);
 toggleInert(driveText,title<.55);toggleInert(foot,title<.55);
 if(!reduced.matches){
  fade(intro,1-smooth(p/.15));fade(base,1-smooth(p/.095));
  intro.style.transform='translate3d(0,'+(-54*clamp(p/.16)).toFixed(1)+'px,0)';
 }else{for(const el of [intro,base])el.removeAttribute('style')}
 toggleInert(intro,!reduced.matches&&p>.119);toggleInert(base,!reduced.matches&&p>.076);
 topSection.classList.toggle('resting',reduced.matches||p>.13);
}
const visible=new Set();
function update(){
 queued=false;
 const y=scrollY,vh=innerHeight;
 const bookRect=small.matches&&visible.has(booking)?booking.getBoundingClientRect():null;
 const spaRect=visible.has(springs)?springs.getBoundingClientRect():null;
 const mapRect=visible.has(mapBox)?mapBox.getBoundingClientRect():null;
 const tour=tripZone.getBoundingClientRect();
 const hide=!!(!small.matches||y<atlasY-vh*.5||bookRect&&bookRect.top<vh*.85&&bookRect.bottom>65||
  tour.top<vh*.95&&tour.bottom>60||route.getBoundingClientRect().top<vh*.65);
 header.classList.toggle('scrolled',y>60);
 if(mobileDock.hidden!==hide)mobileDock.hidden=hide;
 drive(reduced.matches?1:clamp(y/span));
 if(!reduced.matches){
  const yaw=smooth((y/span-.852)/.038);
  fade(car,1-yaw);
  if(y/span>.8){const out=1-smooth((y/span-.801)/.046);fade(foot,out);fade(driveText,out)}
  if(playing&&pauseTour.hidden!==(y/span<.73))pauseTour.hidden=y/span<.73;
  toggleInert(foot,y/span>.86||y/span<.144);
  moveRover(y)
 }else{car.style.opacity=1;car.style.translate=land.style.translate='none';launch.style.opacity=0;rover.hidden=true}
 if(tour.top<=vh&&tour.bottom>=0){
  const progress=roadSpan>0&&!reduced.matches?clamp(-tour.top/roadSpan):stopAt/5;
  if(progress!==prevT){
   prevT=progress;
   const t=clamp((progress-.065)/.87);
   showStop(Math.round(t*5));

   completed.style.transform='scaleX('+t+')';
  }
 }
 if(spaRect&&!reduced.matches)panorama.style.transform='translateY('+((clamp((vh-spaRect.top)/(vh+spaRect.height))-.5)*15)+'%)';
 if(mapRect)mapBox.style.setProperty('--draw',clamp((vh-mapRect.top)/(vh*.59)));
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
const io=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
  if(e.target===springs)springs.classList.toggle('in-view',e.isIntersecting);
 }
 schedule();
});
[booking,tripZone,mapBox,springs].forEach(el=>io.observe(el));
addEventListener('scroll',()=>{if(!playing)schedule()},{passive:true});
let pendingLayout=0;
function queueLayout(){
 if(pendingLayout)return;
 pendingLayout=requestAnimationFrame(()=>{pendingLayout=0;measure()})
}
addEventListener('resize',queueLayout);
matchMedia('(orientation: landscape)').addEventListener('change',()=>{
 stopDrive();menu(false);queueLayout()
});
reduced.addEventListener('change',measure);
if(window.ResizeObserver){
 const sizes=new ResizeObserver(queueLayout);
 [stage,roadbook,topSection,...chapters].forEach(el=>sizes.observe(el))
}
const originBox=$('#originBox'),town=$('#town'),origin=$('#origin');
const towns=['Москва','Краснодар','Ростов-на-Дону','Рязань','Ставрополь','Воронеж','Волгоград','Санкт-Петербург','Сочи','Казань'];
let city=towns[Math.floor(Math.random()*towns.length)];
try{city=localStorage.getItem('olh-town')||city}catch{}
function setCity(value){
 city=value;selectScenery(value);$('#origin span').textContent=city;origin.setAttribute('aria-label','Город отправления — '+city+'. Изменить');
 $('#originLink').href='https://yandex.ru/maps/?rtext='+encodeURIComponent('Россия, '+city)+'~44.526138,40.179868&rtt=auto';
}
function syncCities(){
 const val=town.value.trim();
 $('#goCity').disabled=!/[а-яёa-z]/i.test(val);
 $$('#cities button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===val)))
}
towns.forEach(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{town.value=t;syncCities()};$('#cities').append(b)});
setCity(city);
origin.onclick=()=>{town.value=city;syncCities();originBox.showModal()};
town.oninput=syncCities;
town.onkeydown=e=>{if(e.key==='Enter')$('#goCity').click()};
$('#goCity').onclick=()=>{
 if(!town.value.trim())return;
 setCity(town.value.trim());
 try{localStorage.setItem('olh-town',city)}catch{}
 originBox.close();
 if(!reduced.matches)scrollTo({top:span*.215,behavior:'instant'});
 schedule()
};
$('#navTrip').onclick=$('.down').onclick=e=>{
 e.preventDefault();menu(false);
 scrollTo({top:reduced.matches?topSection.offsetHeight/2:span*.215,behavior:reduced.matches?'instant':'smooth'})
};
const rooms=[32,27,4,33,35],labels=['На террасе','Спальня','Вторая комната','Двор','Вечер на террасе'];
let room=0;
function roomPhoto(d){
 room=(room+d+rooms.length)%rooms.length;
 const im=$('#albumImage img');
 im.alt=labels[room];im.src=file(rooms[room]);
 $('#albumTitle').innerHTML='<b>'+pad(room+1)+' / 05</b>'+labels[room];
 if(d&&!reduced.matches)im.animate([{opacity:.42},{opacity:1}],{duration:280})
}
controls('#albumArrows',roomPhoto);swipe($('.houseAlbum'),roomPhoto);roomPhoto(0);
$('#albumImage').onclick=()=>openLarge(rooms,room,false);
const sources=[["https://www.terem-ureki.ru/post/dostoprimechatelnosti/hadzhohskij-kanon", "https://www.lagonaki.org/hadzhohskaya-tesnina/"], ["https://oshten-tur.ru/tours/ushchele-rufabgo", "https://fotokto.ru/photo/view/4622498.html"], ["https://lagonaki.ru/otdyh/kanatnaya-doroga-na-hrebet-una-koz/", "https://nashaplaneta.net/europe/russia/adygea-dostoprimechatelnosti-dahovskaya-kanatnaya-doroga"], ["https://kukarta.ru/bolshaya-azishskaya-peshhera/", "https://eostour.ru/tours/odnodnevnye-tury/azishskaya-peshchera-vodopady-rufabgo/"], ["https://chekuda.ru/dahovskaya/rafftingi-i-splavy/rafting-gid", "https://www.newsinfo.ru/news/rafting_granite_gorge_russia/891507/"], ["https://www.kupibilet.ru/blog/lago-naki", "https://tonkosti.ru/%D0%9B%D0%B0%D0%B3%D0%BE-%D0%9D%D0%B0%D0%BA%D0%B8"]];
const order=[0,1,2,4,3,5],albumList=order.map(i=>['route'+i+'.webp','route'+i+'-1.jpg','route'+i+'-2.jpg']);
albumList[0].reverse();
albumList.forEach((list,k)=>list.forEach(n=>names[n]=trips[order[k]][0]));
const track=$('.trackway'),allPlaces=$('#allPlaces'),spot=$('#spotPhoto'),bar=$('#photobar');
let stopAt=0,frameNo=0,photoJob=0;
function openSpot(){openLarge(albumList[stopAt],frameNo,false)}
function changeView(idx){
 frameNo=(idx+3)%3;
 const path=albumList[stopAt][frameNo],i=order[stopAt],pic=path.match(/-(\d)\.jpg$/),link=pic?sources[i][+pic[1]-1]:trips[i][5];
 const seq=++photoJob,im=new Image();
 spot.alt=trips[i][0]+' — фотография '+(frameNo+1);
 im.onload=()=>{
  if(seq!==photoJob)return;
  spot.src=im.src;
  if(!reduced.matches)spot.animate([{opacity:.64},{opacity:1}],{duration:330})
 };
 im.src=file(path);
 $('.source').href=link;
 $('#expandTrip span').textContent=pad(frameNo+1)+' / 03';
 [...bar.children].forEach((el,k)=>el.setAttribute('aria-pressed',k===frameNo));
}
function showStop(n){
 if(n===stopAt&&bar.children.length)return;
 stopAt=n;
 const [name,end,km,time,desc]=trips[order[n]];
 const parts=name.split(' ');
 $('#spotName').innerHTML=parts.shift()+' <em>'+parts.join(' ')+'</em>';
 $('#legNo').textContent=pad(n+1);$('#km').textContent=km+' км от дома';$('#duration').textContent='около '+time;
 $('#spotText').textContent=desc;
 $('#path').href='https://yandex.ru/maps/?rtext=44.526138,40.179868~'+end+'&rtt=auto';
 $$('.waypoint').forEach((el,i)=>el.setAttribute('aria-current',i===n));
 $$('#stopList button').forEach((el,i)=>el.setAttribute('aria-current',i===n));
 bar.replaceChildren();
 albumList[n].forEach((fileId,k)=>{
  const b=document.createElement('button'),im=new Image();
  b.setAttribute('aria-label',name+', фото '+(k+1));
  im.alt='';im.loading='lazy';im.src=file(fileId);b.append(im);
  b.onclick=()=>k===frameNo?openSpot():changeView(k);bar.append(b)
 });
 changeView(0)
}
function jumpStop(n){
 n=(n+6)%6;
 if(allPlaces.open)allPlaces.close();
 if(roadSpan&&!reduced.matches){
  const target=scrollY+tripZone.getBoundingClientRect().top+(.065+.87*n/5)*roadSpan;
  scrollTo({top:target,behavior:Math.abs(stopAt-n)===1?'smooth':'instant'})
 }else{showStop(n);prevT=-1;schedule()}
}
order.forEach((i,k)=>{
 const [title,end,km,time]=trips[i];
 const point=document.createElement('button');point.className='waypoint';
 point.style.left=k*20+'%';point.setAttribute('aria-label',title);point.title=title;point.onclick=()=>jumpStop(k);
 track.append(point);
 const btn=document.createElement('button');
 btn.innerHTML=title+'<small>'+km+' км · '+time+'</small>';
 btn.onclick=()=>jumpStop(k);$('#stopList').append(btn);
});
$('#allStops').onclick=()=>allPlaces.showModal();
controls('#legArrows',d=>jumpStop(stopAt+d));
$('#expandTrip').onclick=openSpot;
swipe(roadbook,d=>changeView(frameNo+d));
measure();
