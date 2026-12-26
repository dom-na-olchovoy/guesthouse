'use strict';
(()=>{
const cfg=window.HOUSE;
const DAY=86400000, iso=t=>new Date(t).toISOString().slice(0,10),today=()=>iso(Date.now()+10800000);
const add=(s,n)=>iso(Date.parse(s)+n*DAY);
const shift=(s,n)=>{let d=new Date(s);d.setUTCMonth(d.getUTCMonth()+n,1);return iso(d)};
const format=d=>d.split('-').reverse().join('.');
const full=d=>new Date(d).toLocaleDateString('ru-RU',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
const month=s=>s.slice(0,7)+'-01';
const inRange=(s,r)=>s>=r[0]&&s<r[1];
const closed=s=>cfg.blocked.some(r=>inRange(s,r));
function tariff(s){
 const item=cfg.rates.find(r=>inRange(s,r));
 return item?item[2]:s.slice(5)>='12-30'||s.slice(5)<='01-09'?cfg.holiday:cfg.base;
}
function quote(a,b,pet){
 if(!a||!b||b<=a||a<today()||cfg.blocked.some(([u,v])=>a<v&&b>u))return null;
 let fees=new Map(),sum=0;
 for(let d=a;d<b;d=add(d,1)){let cost=tariff(d);fees.set(cost,(fees.get(cost)||0)+1);sum+=cost}
 const nights=(Date.parse(b)-Date.parse(a))/DAY;
 const petFee=pet?cfg.pet*nights:0;
 const pre=Math.round(sum*cfg.deposit)/100,total=sum+petFee;
 return {total,pre,left:Math.round((total-pre)*100)/100,nights,petFee,fees};
}
function phrase(n){return n+' '+(n%100>=11&&n%100<=14?'ночей':n%10===1?'ночь':n%10>=2&&n%10<=4?'ночи':'ночей')}
let start='',end='',viewMonth=month(today()),active=false;
const days=$('#days'),guests=$('#guests'),pet=$('#pet'),request=$('#request'),dialog=$('#message');
const [prev,next]=$$('.month button'), [less,more]=$$('.step button');
const head=$('#period'),tip=$('#tip'),from=$('#arrival'),to=$('#leave');
const short=s=>s.slice(5).split('-').reverse().join('.')+'.'+s.slice(2,4);
const showTip=()=>start&&!end?'Выберите день выезда':end?'Новый заезд — нажмите на дату':'Выберите день заезда';
function pick(d){
 if(!start||end||d<=start){
  if(closed(d))return;
  start=d;end='';
 }else{
  const blocked=cfg.blocked.filter(([a,b])=>start<b&&a<d).sort((a,b)=>a[0].localeCompare(b[0]))[0];
  if(blocked){tip.textContent='Ночь с '+short(blocked[0])+' занята. Выберите более ранний выезд.';return}
  end=d;
 }
 render();days.querySelector('[data-date="'+d+'"]')?.focus({preventScroll:true});
 if(end){track('price');if(matchMedia('(max-width:960px)').matches)$('.estimate').scrollIntoView({block:'start'})}
}
function render(){
 head.textContent=new Date(viewMonth).toLocaleString('ru-RU',{month:'long',timeZone:'UTC'}).replace(/^./,s=>s.toUpperCase())+' '+viewMonth.slice(0,4);
 prev.disabled=viewMonth<=month(today());next.disabled=viewMonth>='9999-11-01';
 const beginning=(new Date(viewMonth).getUTCDay()+6)%7;
 days.replaceChildren();
 const checkOut=!!(start&&!end);
 for(let d=viewMonth;d<shift(viewMonth,1);d=add(d,1)){
  const day=document.createElement('button'),fee=tariff(d),busy=closed(d),past=d<today();
  const exitDay=busy&&checkOut&&d>start&&!closed(add(d,-1));
  day.dataset.date=d;
  if(d===viewMonth)day.style.gridColumnStart=beginning+1;
  day.disabled=past||busy&&!exitDay;
  day.classList.toggle('special',fee!==cfg.base);
  day.classList.toggle('closed',busy&&!exitDay&&!past);
  day.classList.toggle('selected',d===start||d===end);
  day.classList.toggle('between',!!end&&d>start&&d<end);
  day.classList.toggle('today',d===today());
  day.setAttribute('aria-pressed',String(d===start||d===end));
  const subtitle=past?'':d===end?'выезд':busy?exitDay?'выезд':'занято':money(fee).replace(/\s*₽/,'');
  day.innerHTML='<span>'+Number(d.slice(8))+'</span><small>'+subtitle+'</small>';
  day.setAttribute('aria-label',full(d)+' '+(busy||past||d===end?subtitle:money(fee)+' за ночь'));
  day.onclick=()=>pick(d);days.append(day)
 }
 tip.textContent=showTip();
 $('#arrival strong').textContent=start?format(start):'Выбрать';
 $('#leave strong').textContent=end?format(end):'Выбрать';
 from.classList.toggle('active',!start);to.classList.toggle('active',checkOut);
 update();
}
function update(){
 const q=quote(start,end,pet.checked);
 request.textContent=q?'Подготовить запрос':start?'Выбрать выезд':'Выбрать заезд';
 if(!q){$('#amount').innerHTML='<p>'+(start?'Укажите дату выезда для расчёта.':'Выберите даты в календаре.')+'</p><small>За детей доплаты нет. Предоплата — '+cfg.deposit+'% за дом.</small>';return}
 const items=Array.from(q.fees,([cost,n])=>n+' × '+money(cost));
 const extra=pet.checked?'<small>Питомец — '+q.nights+' × '+money(cfg.pet)+' = '+money(q.petFee)+'</small>':'';
 $('#amount').innerHTML='<small>'+items.join(' + ')+'</small>'+extra+'<div class="row"><span>За '+phrase(q.nights)+'</span><strong>'+money(q.total)+'</strong></div><p class="row"><span>Предоплата '+cfg.deposit+'% за дом</span><b>'+money(q.pre)+'</b></p><p class="row"><span>Остаток</span><b>'+money(q.left)+'</b></p>';
}
prev.onclick=()=>{viewMonth=shift(viewMonth,-1);render()};
next.onclick=()=>{viewMonth=shift(viewMonth,1);render()};
$('#reset').onclick=()=>{start=end='';viewMonth=month(today());render()};
function choose(){menu(false);$('#booking').scrollIntoView({block:'start'});head.setAttribute('tabindex','-1');head.focus({preventScroll:true})}
$$('[data-book]').forEach(b=>b.onclick=choose);
from.onclick=()=>{viewMonth=month(start||today());start=end='';render();choose()};
to.onclick=()=>{viewMonth=month(end||start||today());end='';render();choose()};
function step(n){
 guests.value=String(Math.max(1,Math.min(6,Number(guests.value)+n)));
 less.disabled=guests.value==='1';more.disabled=guests.value==='6'
}
less.onclick=()=>step(-1);more.onclick=()=>step(1);
pet.onchange=update;
const contact=$('#guestName'),note=$('#comment'),draft=$('#draft'),sent=$('#sent');
function message(){
 const q=quote(start,end,pet.checked);
 if(!q)return '';
 return ['Здравствуйте!'+(contact.value.trim()?' Меня зовут '+contact.value.trim()+'.':''),'Свободен ли дом на Ольховой с '+format(start)+' по '+format(end)+'?',phrase(q.nights)+', всего гостей — '+guests.value+'.',pet.checked?'Приезжаем с питомцем. Доплата — '+q.nights+' × '+money(cfg.pet)+' = '+money(q.petFee)+'.':'','Итого '+money(q.total)+', предоплата '+money(q.pre)+', остаток '+money(q.left)+'.',note.value.trim()].filter(Boolean).join('\n')
}
function prepare(){draft.textContent=message();$('#copy').textContent='Скопировать текст'}
request.onclick=()=>{
 if(!quote(start,end,pet.checked)){if(start<today())start=end='';render();choose();return}
 prepare();sent.textContent='Если MAX не откроется, скопируйте текст и найдите нас по номеру +7 952 979-54-06.';dialog.showModal();track('request')
};
$('form').oninput=prepare;
async function copy(){
 try{await navigator.clipboard.writeText(draft.textContent);$('#copy').textContent='Скопировано';return true}
 catch{const r=document.createRange(),s=getSelection();r.selectNodeContents(draft);s.removeAllRanges();s.addRange(r);if(document.execCommand('copy')){$('#copy').textContent='Скопировано';return true}sent.textContent='Выделите текст и скопируйте его вручную.';return false}
}
$('#copy').onclick=copy;
$('form').onsubmit=async e=>{
 e.preventDefault();const msg=message();
 if(!msg){sent.textContent='Проверьте даты ещё раз.';return}
 const max=e.submitter?.value==='max';
 track(max?'max':'whatsapp');
 sent.textContent='Подтвердите отправку в мессенджере. Бронь согласуют хозяева.';
 if(max){
  if(/^https:\/\//.test(cfg.max)){window.open(cfg.max,'_blank','noopener');await copy()}
  else{location.href='max://chat/79529795406?text='+encodeURIComponent(msg)}
  sent.textContent='MAX открывается в приложении. Если чат не открылся, скопируйте запрос и найдите нас по номеру +7 952 979-54-06.'
 }else window.open('https://wa.me/79529795406?text='+encodeURIComponent(msg),'_blank','noopener')
};
$$('[data-petfee]').forEach(s=>s.textContent=money(cfg.pet));
$$('[data-petexample]').forEach(s=>s.textContent=money(cfg.pet*3));
$$('[data-deposit]').forEach(s=>s.textContent=cfg.deposit+'%');
const min=Math.min(cfg.base,cfg.holiday,...cfg.rates.filter(r=>r[1]>today()).map(r=>r[2]));
$('#fromPrice').textContent='от '+money(min)+' за ночь';
$('#notice').textContent='Цены в рублях за ночь. С 30 декабря по 9 января — '+money(cfg.holiday)+' за ночь.'+(cfg.rates.length?' Для отдельных дат действует цена в календаре.':'')+(cfg.updated?' Занятость обновлена '+format(cfg.updated)+'.':' Уточните доступность выбранных дат у хозяев.');
if(cfg.security){$('#security').hidden=false;$('#security').textContent=cfg.security}
if(cfg.payment&&/^https:\/\//.test(cfg.payment)){$('#pay').hidden=false;$('#pay').href=cfg.payment}
if(cfg.max&&/^https:\/\//.test(cfg.max))$('a[href^="max:"]').href=cfg.max;
function track(goal){if(active)window.ym(Number(cfg.counter),'reachGoal',goal)}
if(/^[1-9]\d{3,12}$/.test(cfg.counter)&&location.protocol==='https:'){
 const ask=document.createElement('aside');ask.className='consent';ask.innerHTML='Разрешить Яндекс Метрике собирать статистику посещений?<button>Разрешить</button><button>Отказаться</button>';
 function enable(){
  if(active)return;active=true;window.ym=function(){(window.ym.a=window.ym.a||[]).push(arguments)};ym.l=Date.now();
  const s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.append(s);
  ym(Number(cfg.counter),'init',{clickmap:false,trackLinks:false,webvisor:false,accurateTrackBounce:true})
 }
 let consent;try{consent=localStorage.getItem('olh-consent')}catch{}
 if(consent==='yes')enable();else if(!consent)document.body.append(ask);
 ask.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{try{localStorage.setItem('olh-consent',i?'no':'yes')}catch{}ask.remove();if(!i)enable()});
}
render()
})();
