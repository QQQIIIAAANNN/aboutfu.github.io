/* Parametric study. Three parametric surfaces, sampled in section. */
(function(root){
'use strict';
const {sin,cos,PI,abs,pow,hypot,min,max,round,sqrt}=Math, TAU=2*PI;
function superellipse(t,n) {return Math.sign(t)*pow(abs(t),n)}
function surface(t,u,m,d=1) {
 let x,y,z, r;
 if(m===0){
  let c=.43*superellipse(cos(u),.34)*d,s=.67*superellipse(sin(u),.34)*d,q=1.5*t-.33;
  r=1.08+.12*cos(3*t+.2)+c*cos(q)+s*sin(q);
  z=.5*sin(2*t-.65)+s*cos(q)-c*sin(q);
  x=r*cos(t);y=r*sin(t)
 }else if(m===1){
  let v=t/PI-1;
  x=d*(.53+v*v*.6+.22*sin(u*3))*cos(u-v*1.9)+.42*sin(v*3);
  y=d*(.57+v*v*.45+.22*sin(u*3))*sin(u-v*1.9);
  z=1.52*v+.11*sin(u*3);
 }else if(m===2){
  // A standing wave folded into a canopy.
  let v=t/PI-1;
  r=1.12+.39*v+.14*sin(3*u+v);
  z=.57*sin(u*2+v*1.42)+.32*v+.27*cos(3*u)-.5*(1-d);
  x=1.1*r*cos(u); y=r*sin(u)
 }
 return [x,y,z]
}
function mesh(m=0,n=126,k=72) {
 const vertices=[],faces=[]
 const thick=[.012,.021,.025][m]
 for(let i=0;i<n;i++){
   const t=i/n*TAU,j0=vertices.length/3;
   for(let j=0;j<k;j++){
     const u=j*TAU/k;
     for(let p=0;p<4;p++){
      vertices.push(...surface(t+((p==1||p==2)?thick:0),u,m,p>1?.79:1))
     }
   }
   for(let j=0;j<k;j++)for(let p=0;p<4;p++){
     let a=j0+j*4,b=j0+((j+1)%k)*4;
     faces.push(3*(a+p),3*(b+p),3*(a+(p+1)%4),3*(b+(p+1)%4),p,i)
   }
 }
 return {vertices:new Float32Array(vertices),faces:new Int32Array(faces),n}
}
function project(vertices,pts,A,B,G,scale,mx,my){
 const a=cos(A),b=sin(A),c=cos(B),d=sin(B),e=cos(G),f=sin(G);
 for(let i=0;i<vertices.length;i+=3){
  const x=vertices[i],y=vertices[i+1],z=vertices[i+2],r=x*a+y*b,s=y*a-x*b,u=s*c+z*d,v=z*c-s*d;
  const h=scale*(1+.066*v);
  pts[i]=mx+(r*e+u*f)*h;pts[i+1]=my+(-u*e+r*f)*h;pts[i+2]=v*scale
 }
}
function drawModel(model,target,depth,sz,pts,A,B,G,size,accent=1){
 const {vertices,faces,n}=model;
 depth.fill(-1e5);target.fill(0);
 project(vertices,pts,A,B,G,size*sz,sz*.50,sz*.51)
 function tri(a,b,c,co1,co2,co3){
  const xa=pts[a],ya=pts[a+1],za=pts[a+2],xb=pts[b],yb=pts[b+1],xc=pts[c],yc=pts[c+1];
  const x1=xb-xa,y1=yb-ya,x2=xc-xa,y2=yc-ya,z1=pts[b+2]-za,z2=pts[c+2]-za,det=x1*y2-y1*x2;
  if(abs(det)<.01)return;
  const ix=1/det,dx=z1*y2-z2*y1,dy=z2*x1-z1*x2;
  const minY=max(0,Math.ceil(min(ya,yb,yc))),maxY=min(sz-1,Math.floor(max(ya,yb,yc)));
  const k1=x1/y1,k2=x2/y2,k3=(xc-xb)/(yc-yb),step=ix*dx;
  for(let y=minY;y<=maxY;y++){
   const test1=ya>y,test2=yb>y,test3=yc>y;
   if(test1==test2&&test2==test3)continue;
   const p=test1!==test2?xa+k1*(y-ya):xb+k3*(y-yb),q=test1!==test3?xa+k2*(y-ya):xb+k3*(y-yb);
   const x0=max(0,Math.ceil(min(p,q))),xF=min(sz-1,Math.floor(max(p,q)));
   let z=za+step*(x0-xa)+dy*ix*(y-ya),i=sz*y+x0;
   for(let x=x0;x<=xF;x++,i++,z+=step){
     if(z<=depth[i])continue
     depth[i]=z;
     const v=(x-xa)*ix,w=(y-ya)*ix,lum=co1+(co2-co1)*(v*y2-w*x2)+(co3-co1)*(w*x1-v*y1);
     let tone=min(255,max(6,lum))|0;
     target[i]=orange?0xff000000|(tone*.14|0)<<16|(tone*.38|0)<<8|min(255,round(tone*1.15+64)):0xff000000|(tone+min(4,255-tone))<<16|(tone+1-(tone==255))<<8|tone;
   }
  }
 }
 let orange=false;
 for(let off=0;off<faces.length;off+=6){
   const a=faces[off],b=faces[off+1],c=faces[off+2],d=faces[off+3],part=faces[off+4],idx=faces[off+5]
   let dx=pts[b]-pts[a],dy=pts[b+1]-pts[a+1],dz=pts[b+2]-pts[a+2], ex=pts[c]-pts[a],ey=pts[c+1]-pts[a+1],ez=pts[c+2]-pts[a+2];
   let nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex;
   let inv=(nz<0?-1:1)/sqrt(nx*nx+ny*ny+nz*nz+1e-9);
   nx*=inv;ny*=inv;nz*=inv;
   let lambert=max(0,-nx*.42-ny*.86+nz*.30), spec=pow(max(0,-nx*.36-ny*.57+nz*.74),13);
   let light=.13+.8*lambert+.67*spec+.32*max(0,nx*.85+ny*.43-nz*.21);
   let depthLight=.69+.30*pts[a+2]/(size*sz);
   let top=(160+148*light)*depthLight,side=(27+216*light)*depthLight
   orange=accent&&(idx==n-22||idx==n-23||idx==n-24);
   if(orange){side+=65;top+=65}
   let f=part===0?top:part===1?side:part===2?side*.15:side*.09,g=part===1?side*.09:part===3?side:f;
   tri(a,b,c,f,f,g);tri(c,d,b,g,g,f)
 }
}

// Non-indexed faces allow each fin to have a sharp rim and a soft shadow at its root.
function gpuRenderer(canvas) {
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 const program=gl.createProgram();
 function compile(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 compile(gl.VERTEX_SHADER,`
 attribute vec3 aPos, aNorm, aMat;
 uniform vec3 angles;
 uniform float scale;
 varying vec3 color;
 vec3 turn(vec3 p,vec3 c,vec3 s) {
   vec2 r=vec2(p.x*c.x+p.y*s.x,p.y*c.x-p.x*s.x);
   float u=r.y*c.y+p.z*s.y;
   return vec3(r.x*c.z+u*s.z, -u*c.z+r.x*s.z,p.z*c.y-r.y*s.y);
 }
 void main(){
   vec3 c=cos(angles),s=sin(angles);
   vec3 p=turn(aPos,c,s);
   vec3 n=turn(aNorm,c,s);
   if(n.z < 0.) n=-n;
   float diffuse=max(0.,dot(n,vec3(-.42,-.86,.30)));
   float spec=pow(max(0.,dot(n,vec3(-.36,-.57,.74))),13.);
   float light=.13+.8*diffuse+.67*spec+.32*max(0.,dot(n,vec3(.85,.43,-.21)));
   float brightness=(.68+.30*p.z)*(.106+.847*light+aMat.y*(.52-.267*light))*aMat.x;
   color=vec3(brightness)+vec3(0.,.004,.014);
   if(aMat.z>.5) color=vec3((brightness+.28)*1.15+.25,(brightness+.28)*.38,(brightness+.28)*.12);
   gl_Position=vec4(p.xy*vec2(2.,-2.)*scale*(1.+.066*p.z)+vec2(0.,-.02),-p.z*.4,1.);
 }`);
 compile(gl.FRAGMENT_SHADER,`precision mediump float;
 varying vec3 color;
 void main(){gl_FragColor=vec4(color,1.0);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const a=gl.getUniformLocation(program,'angles'),z=gl.getUniformLocation(program,'scale');
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 ['aPos','aNorm','aMat'].forEach((name,i)=>{
   const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);
   gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,12*i)
 });
 let prev=null;
 function upload(model){
  const {vertices:v,faces:f,n}=model;
  const data=new Float32Array(f.length*9);
  let k=0;
  for(let i=0;i<f.length;i+=6){
    const a=f[i],b=f[i+1],c=f[i+2],d=f[i+3],part=f[i+4],idx=f[i+5];
    const dx=v[b]-v[a],dy=v[b+1]-v[a+1],dz=v[b+2]-v[a+2],ex=v[c]-v[a],ey=v[c+1]-v[a+1],ez=v[c+2]-v[a+2];
    const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex;
    const inv=1/(sqrt(nx*nx+ny*ny+nz*nz)+1e-9);
    const hi=(part===0||part===1)?1:.09,lo=(part===0||part===3)?1:.09;
    function add(p,shade){
     data[k++]=v[p];data[k++]=v[p+1];data[k++]=v[p+2];
     data[k++]=nx*inv;data[k++]=ny*inv;data[k++]=nz*inv;
     data[k++]=shade;data[k++]=part===0?1:0;data[k++]=idx>=n-24&&idx<=n-22?1:0;
    }
    add(a,hi);add(b,hi);add(c,lo);add(c,lo);add(d,lo);add(b,hi);
  }
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);prev=model
 }
 return function(model,A,B,G,zoom){
   if(prev!==model)upload(model)
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform3f(a,A,B,G);gl.uniform1f(z,zoom)
   gl.drawArrays(gl.TRIANGLES,0,model.faces.length)
 }
}
const presets=[[.68,.835,-.74,.238,132],[.25,1.23,-.25,.203,78],[.3,.81,-.28,.238,61]];
root.Forms={mesh,drawModel,project,surface,presets,gpuRenderer}
})(typeof module!=='undefined'?module.exports:window)
