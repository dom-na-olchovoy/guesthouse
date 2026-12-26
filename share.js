(()=>{
 const button=document.querySelector('.gh-share');
 if(!button)return;
 const title=document.title,url=document.querySelector('link[rel="canonical"]').href;
 const caption=button.querySelector('span');
 let timer;
 button.hidden=false;
 button.addEventListener('click',async()=>{
   if(navigator.share){
     try{await navigator.share({title,url});return}
     catch(err){if(err.name==='AbortError')return}
   }
   try{
     await navigator.clipboard.writeText(url);
     clearTimeout(timer);
     caption.textContent='Ссылка скопирована';
     timer=setTimeout(()=>caption.textContent='Поделиться',3000);
   }catch{
     window.prompt('Скопируйте ссылку',url);
   }
 });
})();
