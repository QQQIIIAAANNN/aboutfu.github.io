(()=>{
 const canvas=document.querySelector('#model'),poster=document.querySelector('#poster'),pause=document.querySelector('.pause'),modes=[...document.querySelectorAll('.mode')],reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const {mesh,drawModel,presets,gpuRenderer}=Forms;
 let gpu,model,angle,offset=0,lift=0,zoom,drag=null,mode=-1,last=0,t=0,visible=false,auto=!reduced.matches,dirty=true,raf=0,soft;
 try{gpu=gpuRenderer(canvas)}catch{poster.hidden=false}
 const size=()=>Math.min(1660,Math.round(canvas.getBoundingClientRect().width*Math.max(1.6,devicePixelRatio)));
 function resize(){
  const n=gpu?size():Math.min(1030,size());
  if(n>0&&canvas.width!==n){
   canvas.width=canvas.height=n
   if(!gpu){
    const ctx=canvas.getContext('2d');
    if(ctx){
     const im=ctx.createImageData(n,n);
     soft={ctx,im,rgba:new Uint32Array(im.data.buffer),depth:new Float32Array(n*n)}
    }
   }
   request()
  }
 }
 function request(){dirty=true;if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(paint)}
 function paint(now){
   raf=0;
   if(!visible||document.hidden)return
   const dt=last?Math.min(120,now-last):0;
   if(dirty||dt>=(gpu?31:96)||!last){
    last=now;
    if(auto&&!drag)t+=dt*.00025;
    const a=angle[0]+offset+.18*Math.sin(t),b=angle[1]+lift+.1*Math.sin(.62*t),g=angle[2]+.088*Math.sin(.5*t);
    if(gpu)gpu(model,a,b,g,zoom);
    else if(soft){
     drawModel(model,soft.rgba,soft.depth,canvas.width,model.points,a,b,g,zoom);
     soft.ctx.putImageData(soft.im,0,0)
    }
    poster.hidden=!!(gpu||soft);dirty=false;
   }
   if(auto&&!drag)raf=requestAnimationFrame(paint)
 }
 function setForm(m){
   offset=lift=t=0;
   if(m!==mode){
    mode=m;angle=presets[m];zoom=angle[3];
    model=mesh(mode,angle[4],gpu?112:68);model.points=new Float32Array(model.vertices.length);
    poster.src='assets/form-'+m+'.webp';
    if(!reduced.matches&&visible)canvas.animate([{transform:'scale(.92) rotate(-7deg)',opacity:.22},{transform:'none',opacity:1}],{duration:540,easing:'cubic-bezier(.15,.75,.2,1)'});
    modes.forEach((btn,i)=>btn.setAttribute('aria-pressed',m===i));
   }
   request()
 }
 function rotateBy(x,y){offset+=x;lift+=y;request()}
 function running(b){auto=b;pause.setAttribute('aria-pressed',!auto);request()}
 modes.forEach((btn,i)=>btn.onclick=()=>setForm(i));
 pause.onclick=()=>running(!auto);
 canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 canvas.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag?.id)return;
   const s=5/canvas.clientWidth;
   rotateBy((e.clientX-drag.x)*s,(e.clientY-drag.y)*-s);
   drag.x=e.clientX;drag.y=e.clientY
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null;request()});
 canvas.addEventListener('keydown',e=>{
  if(e.key==='Home')setForm(mode);
  else if(e.key===' ')running(!auto);
  else if(e.key.startsWith('Arrow'))rotateBy(({ArrowRight:.16,ArrowLeft:-.16})[e.key]||0,({ArrowUp:.16,ArrowDown:-.16})[e.key]||0);
  else return;
  e.preventDefault()
 });
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();poster.hidden=false;visible=false});
 canvas.addEventListener('webglcontextrestored',()=>{gpu=gpuRenderer(canvas);visible=true;request()});
 document.addEventListener('visibilitychange',request);reduced.addEventListener('change',e=>running(!e.matches));
 setForm(0);running(auto);resize()
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(canvas)
})();
