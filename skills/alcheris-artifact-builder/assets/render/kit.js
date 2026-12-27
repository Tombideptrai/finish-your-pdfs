// Clay, noise, shapes, lamps and the averaged renderer. z is up. You rarely need to touch this: use picture.js.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {T};
export const log=s=>fetch('/log',{method:'POST',body:String(s)});
window.onerror=(m,s,l)=>log('ERR '+m+' '+l); window.onunhandledrejection=e=>log('ERR '+(e.reason?.stack||e.reason));
// ---------- Python's random numbers, so hair and coins land where they did in Blender
export class Rand{
  constructor(seed){const m=this.m=new Uint32Array(624);m[0]=19650218;for(let i=1;i<624;i++)m[i]=Math.imul(1812433253,m[i-1]^(m[i-1]>>>30))+i;let i=1;
    for(let k=0;k<624;k++){m[i]=(m[i]^Math.imul(m[i-1]^(m[i-1]>>>30),1664525))+seed;if(++i>=624){m[0]=m[623];i=1}}
    for(let k=0;k<623;k++){m[i]=(m[i]^Math.imul(m[i-1]^(m[i-1]>>>30),1566083941))-i;if(++i>=624){m[0]=m[623];i=1}}m[0]=0x80000000;this.i=624;this.g=null}
  u32(){const m=this.m;if(this.i>=624){for(let k=0;k<624;k++){const y=(m[k]&0x80000000)|(m[(k+1)%624]&0x7fffffff);m[k]=m[(k+397)%624]^(y>>>1)^(y&1?0x9908b0df:0)}this.i=0}let y=m[this.i++];y^=y>>>11;y^=(y<<7)&0x9d2c5680;y^=(y<<15)&0xefc60000;y^=y>>>18;return y>>>0}
  r(){const a=this.u32()>>>5,b=this.u32()>>>6;return(a*67108864+b)/9007199254740992}
  u(a,b){return a+(b-a)*this.r()}
  gauss(m,s){let z=this.g;this.g=null;if(z===null){const x=this.r()*2*Math.PI,q=Math.sqrt(-2*Math.log(1-this.r()));z=Math.cos(x)*q;this.g=Math.sin(x)*q}return m+z*s}
}
// ---------- noise: one table, used for the lumps here and for the fine detail on the graphics card
const NS=64,nd=new Float32Array(NS**3);{let z=1234567;for(let i=0;i<nd.length;i++){z=(z*16807)%2147483647;nd[i]=z/2147483647}}
const nz=new T.Data3DTexture(nd,NS,NS,NS);nz.format=T.RedFormat;nz.type=T.FloatType;nz.minFilter=nz.magFilter=T.LinearFilter;nz.wrapS=nz.wrapT=nz.wrapR=T.RepeatWrapping;nz.needsUpdate=true;
const fade=f=>f*f*f*(f*(f*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t;
export function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=fade(x-X),v=fade(y-Y),w=fade(z-Z),h=(a,b,c)=>nd[(a&63)+64*((b&63)+64*(c&63))];
  return lerp(lerp(lerp(h(X,Y,Z),h(X+1,Y,Z),u),lerp(h(X,Y+1,Z),h(X+1,Y+1,Z),u),v),lerp(lerp(h(X,Y,Z+1),h(X+1,Y,Z+1),u),lerp(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),u),v),w)}
// ---------- clay
const boil={value:new T.Vector3()};export const setBoil=(x,y,z)=>boil.value.set(x,y,z);
const GL=`varying vec3 vO;uniform highp sampler3D nz;uniform vec3 boil;uniform float uRidge,uDent;
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return textureLod(nz,(i+f+.5)/64.,0.).r;}
float fb(vec3 p){return ns(p)*.55+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.17;}
float hgt(vec3 p){float m=smoothstep(.54,.68,ns(p*2.3+5.));float r=.5+.5*sin(length(p.xz*1.05+.25*ns(p*3.))*95.+5.*ns(p*2.));return uDent*(.066*fb(p*4.5)+.0065*fb(p*17.))+uRidge*.0030*r*m;}
`;
const MATS={};
export function mat(name,col,{rough=.55,spec=.76,ridge=1,dent=1,smooth=false}={}){
  if(MATS[name])return MATS[name];
  const M=new T.MeshPhysicalMaterial({color:col,roughness:rough,specularIntensity:spec,side:T.DoubleSide}),u={nz:{value:nz},boil,uRidge:{value:ridge},uDent:{value:dent}};
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 ob;varying vec3 vO;uniform vec3 boil;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=ob+boil;\n#ifdef USE_INSTANCING\nvO+=vec3(float(gl_InstanceID)*.73,float(gl_InstanceID)*.31,0.);\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL).replace('#include <color_fragment>','#include <color_fragment>\n'+(smooth?'':'diffuseColor.rgb*=mix(.86,1.05,smoothstep(.35,.65,fb(vO*2.6)));'))
     .replace('#include <normal_fragment_maps>',smooth?'':`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 ox=dFdx(vO),oy=dFdy(vO);float h0=hgt(vO);float hx=hgt(vO+ox)-h0,hy=hgt(vO+oy)-h0;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr);}`)};
  M.customProgramCacheKey=()=>'clay'+smooth;M.name=name;return MATS[name]=M}
// ---------- shapes. Each returns a geometry with position, normal and ob (the clay's own coordinates)
let seedN=0;
function finish(G,lump=.03){   // squash it a bit by hand, then remember where each point sits in the clay
  if(!G.attributes.normal)G.computeVertexNormals();G.deleteAttribute('uv');
  const p=G.attributes.position,n=G.attributes.normal,s=++seedN*1.37,F=1/.32,e=.02,ob=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=n.getX(i),b=n.getY(i),c=n.getZ(i);ob.set([x+s,y+s*.7,z+s*.4],i*3);
    if(lump){const N=(x,y,z)=>noise(x*F+s,y*F+s*.7,z*F+s*.4)*1.25,h=N(x,y,z),g=[(N(x+e,y,z)-h)/e,(N(x,y+e,z)-h)/e,(N(x,y,z+e)-h)/e],d=g[0]*a+g[1]*b+g[2]*c,q=lump*(h-.62);
      p.setXYZ(i,x+a*q,y+b*q,z+c*q);const v=[a-lump*(g[0]-d*a),b-lump*(g[1]-d*b),c-lump*(g[2]-d*c)],l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}}
  G.setAttribute('ob',new T.BufferAttribute(ob,3));if(!G.index){G.setIndex([...Array(p.count).keys()])}
  const I=G.index.array;                                              // make the front of every face agree with its normals
  for(let i=0;i<I.length;i+=3){const[A,B,C]=[I[i],I[i+1],I[i+2]],v=k=>[p.getX(k),p.getY(k),p.getZ(k)],P=v(A),Q=v(B),R=v(C),u=Q.map((t,j)=>t-P[j]),w=R.map((t,j)=>t-P[j]);
    const d=(u[1]*w[2]-u[2]*w[1])*n.getX(A)+(u[2]*w[0]-u[0]*w[2])*n.getY(A)+(u[0]*w[1]-u[1]*w[0])*n.getZ(A);if(d<0){I[i+1]=C;I[i+2]=B}}
  return G}
const make=(pos,idx,nor)=>{const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(nor)G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setIndex(idx);return G};
export function ballG(sc,lump=.035,seg=40){sc=Array.isArray(sc)?sc:[sc,sc,sc];const G=new T.SphereGeometry(1,seg,Math.round(seg*2/3));G.rotateX(Math.PI/2);const p=G.attributes.position,n=G.attributes.normal;
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],m=v.map((t,j)=>t/sc[j]),l=Math.hypot(...m);p.setXYZ(i,v[0]*sc[0],v[1]*sc[1],v[2]*sc[2]);n.setXYZ(i,m[0]/l,m[1]/l,m[2]/l)}return finish(G,lump)}
export function boxG(sz,bev=.03,lump=.03,crisp=false){const h=sz.map(v=>v/2),r=crisp?Math.min(bev,Math.min(...sz)*.4):Math.max(bev,Math.min(...sz)*.28),pos=[],nor=[],idx=[],E=5,M=12;
  const axis=H=>{const L=[];for(let k=0;k<E;k++)L.push(-H+r-r*Math.tan(Math.PI/4*(1-k/E)));for(let k=0;k<=M;k++)L.push(-(H-r)+2*(H-r)*k/M);for(let k=E-1;k>=0;k--)L.push(H-r+r*Math.tan(Math.PI/4*(1-k/E)));return L};
  for(let a=0;a<3;a++)for(const s of[-1,1]){const b=(a+1)%3,c=(a+2)%3,U=axis(h[b]),V=axis(h[c]),o=pos.length/3;
    for(const u of U)for(const v of V){const P=[0,0,0];P[a]=s*h[a];P[b]=u;P[c]=v;const q=P.map((t,j)=>Math.max(-(h[j]-r),Math.min(h[j]-r,t))),d=P.map((t,j)=>t-q[j]),l=Math.hypot(...d);pos.push(...q.map((t,j)=>t+d[j]/l*r));nor.push(...d.map(t=>t/l))}
    for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){const k=o+i*V.length+j;idx.push(k,k+V.length,k+1,k+1,k+V.length,k+V.length+1)}}
  return finish(make(pos,idx,nor),lump)}
export function ringsG(R,lump=.03,closed=false){ // R: rings of points, each joined to the next
  const n=R[0].length,pos=R.flat(2),idx=[],m=R.length;for(let i=0;i<(closed?m:m-1);i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=((i+1)%m)*n+(k+1)%n,d=((i+1)%m)*n+k;idx.push(a,b,c,a,c,d)}return finish(make(pos,idx),lump)}
export const latheG=(prof,fold,lump=.03,seg=96)=>ringsG(prof.map(([z,r])=>Array.from({length:seg},(_,k)=>{const a=2*Math.PI*k/seg,q=r*(1+(fold?fold(z,a):0));return[q*Math.cos(a),q*Math.sin(a),z]})),lump);
export function gridG(f,nx,ny,normal,lump){const pos=[],nor=[],idx=[];for(let i=0;i<ny;i++)for(let k=0;k<nx;k++){pos.push(...f(k/(nx-1),i/(ny-1)));nor.push(...normal);if(i<ny-1&&k<nx-1){const a=i*nx+k;idx.push(a,a+1,a+nx+1,a,a+nx+1,a+nx)}}return finish(make(pos,idx,nor),lump)}
const stand=G=>{G.rotateX(Math.PI/2);return G};   // drawn flat, then stood up to face the camera
export function prismG(poly,th,bev=.02){const s=new T.Shape(poly.map(p=>new T.Vector2(...p))),G=new T.ExtrudeGeometry(s,{depth:th-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:4,steps:1});G.translate(0,0,-(th-2*bev)/2);return finish(stand(G),0)}
// a small font reader (plain TrueType outlines), so no outside library is needed
export async function fontOf(url){const d=new DataView(await(await fetch(url)).arrayBuffer()),tb={};for(let i=0,n=d.getUint16(4);i<n;i++){const o=12+i*16;tb[String.fromCharCode(...[0,1,2,3].map(k=>d.getUint8(o+k)))]=d.getUint32(o+8)}
  const em=d.getUint16(tb.head+18),long=d.getInt16(tb.head+50),nh=d.getUint16(tb.hhea+34),gid=ch=>{const c=ch.charCodeAt(0),n=d.getUint16(tb.cmap+2);for(let i=0;i<n;i++){const o=tb.cmap+d.getUint32(tb.cmap+4+i*8+4);if(d.getUint16(o)!==4)continue;const sc=d.getUint16(o+6)/2;for(let k=0;k<sc;k++){if(d.getUint16(o+14+k*2)<c)continue;const st=d.getUint16(o+16+sc*2+k*2);if(st>c)break;const ro=o+16+sc*6+k*2,r=d.getUint16(ro),dl=d.getUint16(o+16+sc*4+k*2);return r?d.getUint16(ro+r+(c-st)*2):(c+dl)&65535}}return 0};
  const glyph=ch=>{const g=gid(ch),adv=d.getUint16(tb.hmtx+min4(g,nh)*4),lo=i=>long?d.getUint32(tb.loca+i*4):d.getUint16(tb.loca+i*2)*2;let o=tb.glyf+lo(g);const nc=d.getInt16(o);if(nc<0)throw Error('compound letter '+ch);o+=10;const ends=[];for(let i=0;i<nc;i++,o+=2)ends.push(d.getUint16(o));o+=2+d.getUint16(o);const np=ends[nc-1]+1,fl=[];while(fl.length<np){const f=d.getUint8(o++);fl.push(f);if(f&8){let r=d.getUint8(o++);while(r--)fl.push(f)}}
    const ax=(s,m)=>{let v=0;return fl.map(f=>{if(f&s){const q=d.getUint8(o++);v+=f&m?q:-q}else if(!(f&m)){v+=d.getInt16(o);o+=2}return v})},X=ax(2,16),Y=ax(4,32);let s=0;return{adv,cs:ends.map(e=>{const c=[];for(let i=s;i<=e;i++)c.push({x:X[i],y:Y[i],on:fl[i]&1});s=e+1;return c})}};return{em,glyph}}
const min4=(g,n)=>Math.min(g,n-1);
export function textG(font,str,size){const sp=new T.ShapePath(),k=size/font.em;let x=0;for(const ch of str){const g=font.glyph(ch);for(const c of g.cs){const n=c.length,P=i=>c[(i+n)%n],mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),s=c.findIndex(p=>p.on),X=p=>(x+p.x)*k,Y=p=>p.y*k;sp.moveTo(X(P(s)),Y(P(s)));for(let i=1;i<=n;i++){const p=P(s+i);if(p.on)sp.lineTo(X(p),Y(p));else{const q=P(s+i+1),e=q.on?q:mid(p,q);sp.quadraticCurveTo(X(p),Y(p),X(e),Y(e));if(q.on)i++}}}x+=g.adv}
  const G=new T.ExtrudeGeometry(sp.toShapes(),{depth:.036,curveSegments:8,bevelEnabled:true,bevelThickness:.014,bevelSize:.016,bevelSegments:4});G.computeBoundingBox();const b=G.boundingBox;G.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-.018);return finish(stand(G),0)}
export function coinG(r=.115,h=.034,n=36){const pr=[[0,h*.72],[r*.72,h*.72],[r*.78,h],[r*.95,h],[r,h*.7],[r,-h*.7],[r*.95,-h],[r*.78,-h],[r*.72,-h*.72],[0,-h*.72]],pos=[],nor=[],idx=[];
  for(let i=0;i<pr.length-1;i++){const[a,z]=pr[i],[b,w]=pr[i+1],l=Math.hypot(b-a,w-z),nr=-(w-z)/l,nk=(b-a)/l,o=pos.length/3;for(let k=0;k<=n;k++){const t=2*Math.PI*k/n,c=Math.cos(t),s=Math.sin(t);pos.push(a*c,a*s,z,b*c,b*s,w);nor.push(nr*c,nr*s,nk,nr*c,nr*s,nk)}for(let k=0;k<n;k++){const q=o+k*2;idx.push(q,q+1,q+3,q,q+3,q+2)}}return finish(make(pos,idx,nor),.012)}
// ---------- groups. Shapes that never move on their own are merged with their group, which keeps drawing quick
export const root=new T.Scene();const buckets=new Map();
export function E(loc=[0,0,0],par=root,rot=[0,0,0]){const o=new T.Group();place(o,loc,rot);par.add(o);return o}
export function place(o,loc,rot){if(loc)o.position.set(...loc);if(rot)o.rotation.set(rot[0],rot[1],rot[2],'ZYX');return o}
export function put(G,m,par=root,loc=[0,0,0],rot=[0,0,0]){const o=place(new T.Object3D(),loc,rot);o.updateMatrix();G.applyMatrix4(o.matrix);const k=par.uuid+m.name;if(!buckets.has(k))buckets.set(k,{par,m,L:[]});buckets.get(k).L.push(G)}
export function solo(G,m,par=root,loc=[0,0,0],rot=[0,0,0]){const o=place(new T.Mesh(G,m),loc,rot);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;par.add(o);return o}
export function weld(){for(const{par,m,L}of buckets.values())solo(mergeGeometries(L.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','ob'].includes(k))g.deleteAttribute(k);return g})),m,par);buckets.clear()}
// a bendy tube through three points, reshaped every picture (arms)
export function tube(m,par,rad){const A=28,B=22,pos=new Float32Array(A*B*3),nor=new Float32Array(A*B*3),ob=new Float32Array(A*B*3),idx=[],s=++seedN*1.37;for(let i=0;i<A-1;i++)for(let k=0;k<B;k++)idx.push(i*B+k,i*B+(k+1)%B,(i+1)*B+(k+1)%B,i*B+k,(i+1)*B+(k+1)%B,(i+1)*B+k);
  for(let i=0;i<A;i++)for(let k=0;k<B;k++){const a=2*Math.PI*k/B;ob.set([.1*Math.cos(a)+s,.1*Math.sin(a)+s*.7,i/(A-1)*.8+s*.4],(i*B+k)*3)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('ob',new T.BufferAttribute(ob,3));G.setIndex(idx);const o=solo(G,m,par);
  o.bend=(p0,p1,p2)=>{const d1=p1.clone().sub(p0),d2=p2.clone().sub(p1),l1=d1.length(),l2=d2.length(),tg=d1.clone().divideScalar(l1).add(d2.clone().divideScalar(l2)).normalize(),h1=p1.clone().addScaledVector(tg,-l1*.39),h2=p1.clone().addScaledVector(tg,l2*.39);
    const a0=p0.clone().lerp(h1,.39),b1=p2.clone().lerp(h2,.39),bz=[new T.CubicBezierCurve3(p0,a0,h1,p1),new T.CubicBezierCurve3(p1,h2,b1,p2)];let u=null;
    for(let i=0;i<A;i++){const t=i/(A-1)*2,j=t<1?0:1,f=t-j,c=bz[j].getPoint(f),q=bz[j].getTangent(f);if(!u)u=new T.Vector3(0,-1,.01).cross(q).normalize();else u.addScaledVector(q,-u.dot(q)).normalize();const v=q.clone().cross(u),r=lerp(rad[j],rad[j+1],fade(f));
      for(let k=0;k<B;k++){const a=2*Math.PI*k/B,w=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a)),rr=r+.02*(noise(w.x*2+s,w.y*2,i*.35)-.5);pos.set([c.x+w.x*rr,c.y+w.y*rr,c.z+w.z*rr],(i*B+k)*3);nor.set([w.x,w.y,w.z],(i*B+k)*3)}}
    G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=true};return o}
// ---------- the renderer: every picture is the average of N quick passes with the lamps, sky, lens and pixel moved a little
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
export function studio({W=1080,H=1920,N=48,lamps,sky:[skyC,skyS],bounce:[bu,bd,bs],focus,fstop,lens=64,exposure=1.27}){
  const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);document.body.append(R.domElement);const g=R.getContext();g.getExtension('OES_texture_float_linear');g.getExtension('EXT_float_blend');R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.domElement.addEventListener('webglcontextlost',()=>log('ERR graphics card lost'));
  const S=root,bg=new T.Color(skyC);S.background=bg.clone().multiplyScalar(skyS);
  const Ls=lamps.map(([p,t,e,size,c,ms])=>{const l=new T.SpotLight(c,e/Math.PI,0,.95,.15,2);l.position.set(...p);l.target.position.set(...t);l.castShadow=true;l.shadow.mapSize.set(ms,ms);l.shadow.camera.near=1.5;l.shadow.camera.far=20;l.shadow.bias=-.0006;l.shadow.normalBias=.012;S.add(l,l.target);const d=new T.Vector3(...t).sub(l.position).normalize(),u=new T.Vector3(0,0,1).cross(d).normalize(),v=d.clone().cross(u);return{l,p:l.position.clone(),u,v,size}});
  const sky=new T.DirectionalLight(bg,skyS*2*Math.PI);sky.castShadow=true;sky.shadow.mapSize.set(2048,2048);Object.assign(sky.shadow.camera,{left:-5,right:5,top:6,bottom:-5,near:1,far:40});sky.shadow.bias=-.001;sky.shadow.normalBias=.02;sky.target.position.set(0,1,1);S.add(sky,sky.target);S.add(new T.HemisphereLight(bu,bd,bs));
  const cam=new T.PerspectiveCamera(40,W/H,.1,60);cam.up.set(0,0,1);const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType}),ac=new T.WebGLRenderTarget(W,H,{type:T.FloatType,depthBuffer:false}),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const add=new T.ShaderMaterial({uniforms:{t:{value:rt.texture}},vertexShader:vs,fragmentShader:`varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(12.))/${N}.,1.);}`,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false});
  const out=new T.ShaderMaterial({uniforms:{t:{value:ac.texture}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\nvec3 c=gl_FragColor.rgb;c=mix(c,c*c*(3.-2.*c),.42);float l=dot(c,vec3(.3,.59,.11));gl_FragColor.rgb=mix(vec3(l),c,1.12);}',depthTest:false});
  const Q=new T.Mesh(new T.PlaneGeometry(2,2),add),qs=new T.Scene();qs.add(Q);const pf=new Float32Array(4),px=new Uint8Array(4),nap=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});
  const n=.1,th=18/lens*n,tw=th*W/H,ap=lens/1000/(2*fstop);
  async function shoot(camP,camT){
    const cp=new T.Vector3(...camP),tg=new T.Vector3(...camT);cam.position.copy(cp);cam.lookAt(tg);cam.updateMatrixWorld();const right=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1),fw=tg.clone().sub(cp).normalize(),F=new T.Vector3(...focus).sub(cp).dot(fw);
    R.toneMapping=T.NoToneMapping;R.autoClear=true;R.setRenderTarget(ac);R.setClearColor(0,1);R.clear();
    for(let i=0;i<N;i++){const a=(b,k=0)=>hal(i+1+k,b);
      Ls.forEach((L,j)=>L.l.position.copy(L.p).addScaledVector(L.u,(a([2,3,5][j],j*7)-.5)*L.size).addScaledVector(L.v,(a([3,5,2][j],j*11)-.5)*L.size));
      const z=a(2,3),ph=6.2832*a(3,3),r=Math.sqrt(1-z*z);sky.position.set(18*r*Math.cos(ph),1+18*r*Math.sin(ph),1+18*z);
      const lr=ap*Math.sqrt(a(5)),lp=6.2832*a(7),lx=lr*Math.cos(lp),ly=lr*Math.sin(lp),jx=(a(2)-.5)*2*tw/W,jy=(a(3)-.5)*2*th/H;
      cam.position.copy(cp).addScaledVector(right,lx).addScaledVector(up,ly);cam.updateMatrixWorld();cam.projectionMatrix.makePerspective(-tw-lx*n/F+jx,tw-lx*n/F+jx,th-ly*n/F+jy,-th-ly*n/F+jy,n,60);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      R.setRenderTarget(rt);R.autoClear=true;R.render(S,cam);R.autoClear=false;Q.material=add;R.setRenderTarget(ac);R.render(qs,oc);if(i%8==7){g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,pf);await nap()}}
    R.setRenderTarget(null);R.toneMapping=T.AgXToneMapping;R.toneMappingExposure=exposure;Q.material=out;R.render(qs,oc);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)}
  const save=async(name,q=.95)=>{const u=R.domElement.toDataURL('image/jpeg',q),b=Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0));if(!(await fetch('/save?'+name,{method:'POST',body:b})).ok)throw Error('save '+name)};
  return{shoot,save,R,g}}
