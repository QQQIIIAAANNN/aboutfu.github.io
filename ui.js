(()=>{
 const $=(sel,el=document)=>el.querySelector(sel),all=(sel,el=document)=>[...el.querySelectorAll(sel)];
 const root=document.documentElement,body=document.body,lang=()=>root.lang==='en'?'en':'zh';
 function labels(){
   const k=lang();
   all('[data-zh]').forEach(n=>{n.setAttribute('aria-label',n.dataset[k]);if(n.tagName==='BUTTON')n.title=n.dataset[k]});
   if(body.dataset.page==='contact')$('.nav-contact').setAttribute('aria-current','page');
 }
 function setlang(k){
  root.lang=k==='en'?'en':'zh-Hant';labels();
  try{localStorage.setItem('pref-lang',k)}catch{}
 }
 const applyLanguage=()=>{
   const requested=new URL(location.href).searchParams.get('lang');
   let selected=requested==='en'||requested==='zh'?requested:null;
   if(!selected)try{selected=localStorage.getItem('pref-lang')}catch{}
   if(selected)setlang(selected);else labels()
 }
 $('.lang').onclick=()=>{
   setlang(lang()==='en'?'zh':'en');
   const u=new URL(location.href);u.searchParams.set('lang',lang());
   try{history.replaceState(history.state,'',u)}catch{}
 };
 applyLanguage();
 const menu=$('.menu'),header=$('header.top');
 function showMenu(b){body.classList.toggle('nav-open',b);menu.setAttribute('aria-expanded',b)}
 menu.onclick=()=>showMenu(!body.classList.contains('nav-open'));
 addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('nav-open')){showMenu(false);menu.focus()}});
 addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('nav a'))showMenu(false)})
 function update(){header.classList.toggle('scrolled',scrollY>20)}
 addEventListener('scroll',update,{passive:true});update()
 if($('.clock')){
  const date=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'});
  const tick=()=>$('.clock time').textContent=date.format(new Date());tick();setInterval(tick,1000)
 }
 let tid;
 function flash(z,e){const n=$('.notice');n.textContent=lang()==='zh'?z:e;n.classList.add('show');clearTimeout(tid);tid=setTimeout(()=>n.classList.remove('show'),2400)}
 all('.copy').forEach(btn=>btn.onclick=async()=>{
   const text=lang()==='en'&&btn.dataset.copyEn||btn.dataset.copy;
   try{await navigator.clipboard.writeText(text)}
   catch{
     const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;left:-5000px;top:0';body.append(t);t.select();
     let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();btn.focus();
     if(!ok)return prompt(lang()==='zh'?'請複製下列文字':'Copy this text',text)
   }
   flash('已複製','Copied')
 })
 all('.print').forEach(b=>b.onclick=()=>window.print());
 all('[data-toggle]').forEach(group=>{
   const tabs=all('[data-tab]',group);
   tabs.forEach(btn=>btn.onclick=()=>{
     tabs.forEach(b=>b.setAttribute('aria-pressed',b===btn));
     all('[data-panel]',group).forEach(p=>p.toggleAttribute('hidden',p.dataset.panel!==btn.dataset.tab))
   });
 })
 all('[data-movie]').forEach(b=>b.onclick=()=>{
   const f=document.createElement('iframe');f.title=b.getAttribute('aria-label');f.src=b.dataset.movie;f.allow='fullscreen; picture-in-picture; autoplay';f.allowFullscreen=true;b.replaceWith(f);f.focus()
 });
 const box=$('.box'),zone=$('.zoom-zone'),image=$('img',zone),cap=$('.caption',box);
 let collection=[],slide=0;
 function draw(){
  const {src,label}=collection[slide];
  zone.classList.remove('large');image.alt=cap.textContent=label;image.src=src;
  $('.box-btn span').textContent=(slide+1)+' / '+collection.length;
  $('.box-btn').hidden=collection.length===1
 }
 function move(by){slide=(slide+by+collection.length)%collection.length;draw()}
 all('[data-zoom],[data-series]').forEach(b=>b.onclick=()=>{
   if(b.hasAttribute('data-series')){
    collection=JSON.parse(b.dataset.series).map(src=>({src,label:$('img',b).alt}));slide=0
   }else{
    const set=all('[data-zoom]',b.closest('[data-gallery]'));
    collection=set.map(btn=>({src:btn.dataset.zoom,label:$('img',btn).alt}));slide=set.indexOf(b)
   }
   draw();box.showModal()
 });
 $('.x',box).onclick=()=>box.close();$('.prev',box).onclick=()=>move(-1);$('.next',box).onclick=()=>move(1);
 box.onkeydown=e=>{
   if(zone.classList.contains('large'))return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
 };
 image.onclick=e=>{
  const rect=zone.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  if(zone.classList.toggle('large')){
   zone.scrollLeft=x*zone.scrollWidth-rect.width/2;zone.scrollTop=y*zone.scrollHeight-rect.height/2;
  }
 }
 let origin=null;
 zone.ontouchstart=e=>{origin=e.touches.length===1?e.touches[0]:null};
 zone.ontouchend=e=>{
  if(!origin||zone.classList.contains('large')||collection.length<2)return;
  const t=e.changedTouches[0],dx=t.clientX-origin.clientX;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(t.clientY-origin.clientY)*1.3)move(dx<0?1:-1);origin=null
 }
 document.addEventListener('error',e=>{
  const im=e.target;
  if(!(im instanceof HTMLImageElement)||!im.src.includes('static.wixstatic.com')||!im.src.includes('/v1/'))return;
  im.src=im.src.split('/v1/')[0];
 },true)
 window.addEventListener('pageshow',applyLanguage)
})();
