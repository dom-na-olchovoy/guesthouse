'use strict';
(()=>{
 const id=Number(window.HOUSE?.counter);
 if(!/^[1-9]\d{3,12}$/.test(String(id))||location.protocol!=='https:')return;
 const key='olh-consent', direct=['phone','whatsapp','max'];
 let active=false, choice;
 try{choice=localStorage.getItem(key)}catch{}
 function enable(){
  if(active)return;
  active=true;
  const ym=window.ym=window.ym||function(){(ym.a=ym.a||[]).push(arguments)};
  ym.l=Date.now();
  const tag=document.createElement('script');
  tag.async=true;tag.src='https://mc.yandex.ru/metrika/tag.js?id='+id;
  document.head.append(tag);
  ym(id,'init',{clickmap:false,trackLinks:false,webvisor:false,accurateTrackBounce:true,ssr:true,referrer:document.referrer,url:location.href});
 }
 window.olhTrack=goal=>{
  if(!active||!direct.concat(['price','request','avito']).includes(goal))return;
  try{
   window.ym(id,'reachGoal',goal);
   if(direct.includes(goal))window.ym(id,'reachGoal','contact');
  }catch{}
 };
 document.addEventListener('click',e=>{
  const link=e.target.closest?.('a[href]');
  if(!link)return;
  const host=link.hostname;
  if(link.protocol==='tel:')window.olhTrack('phone');
  else if(link.protocol==='max:'||host==='max.ru')window.olhTrack('max');
  else if(host==='wa.me'||host==='api.whatsapp.com')window.olhTrack('whatsapp');
  else if(host==='www.avito.ru'||host==='avito.ru')window.olhTrack('avito');
 },true);
 const panel=document.createElement('aside');
 panel.setAttribute('aria-label','Статистика сайта');
 panel.style.cssText='box-sizing:border-box;position:fixed;z-index:90;right:4vw;bottom:calc(86px + env(safe-area-inset-bottom,0px));width:min(92vw,375px);max-height:calc(100dvh - 106px);overflow:auto;border-radius:20px;padding:17px 19px;background:#1d3129;color:#fff;box-shadow:0 6px 24px #12191138;font:14px/1.45 Arial,sans-serif;text-align:left';
 const label=document.createElement('div');
 panel.append(label);
 const button=(name,action)=>{
  const el=document.createElement('button');el.type='button';el.textContent=name;el.onclick=action;
  el.style.cssText='background:none;color:inherit;font:inherit;min-height:44px;cursor:pointer;padding:7px 11px;border:1px solid currentColor;border-radius:25px;margin:10px 6px 0 0';
  return el;
 };
 const settings=button('Статистика сайта',()=>show(true));
 settings.style.cssText='background:none;border:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;min-height:44px;padding:0';
 document.querySelector('footer')?.append(settings);
 function decide(value){
  choice=value;
  try{localStorage.setItem(key,value)}catch{}
  panel.remove();
  if(value==='yes')enable();
  else if(active){active=false;try{window.ym(id,'destruct')}catch{}}
 }
 panel.append(button('Разрешить',()=>decide('yes')),button('Отказаться',()=>decide('no')));
 function show(focus){
  label.textContent=(choice==='yes'?'Статистика включена. ':choice==='no'?'Статистика выключена. ':'')+'Разрешить Яндекс Метрике использовать cookie для подсчёта посещений и нажатий на кнопки связи? Выбор можно изменить внизу страницы.';
  document.body.append(panel);
  if(focus)panel.querySelector('button').focus();
 }
 window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==choice)decide(e.newValue)});
 if(choice==='yes')enable();else if(choice!=='no')show(false);
})();
