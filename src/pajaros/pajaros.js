// @ts-nocheck
import D from '../data/pajaros.json';
// Un pájaro por paleta. DATOS: color por ave y sitio donde se posa. Una sola carga de figuras: las del ave activa.
(()=>{const raiz=document.documentElement,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,en=document.documentElement.lang==='en';
let activa=D.inicial;const B={};
const ruta=(a,r)=>'/figuras3d/'+a+'/'+r;
function sitio(p,modo){ // punto de la página que toca el ave: borde o interior de un elemento, letra de un título o línea de separación
  const e=document.querySelectorAll(p.en)[p.n||0];if(!e)return null;let r=e.getBoundingClientRect(),y=r.top+r.height*(p.y||0),x=en&&p.xen||p.x;
  if(modo==='linea'){let c=e;while(c&&!(parseFloat(getComputedStyle(c).borderTopWidth)>0))c=c.parentElement;if(c){r=c.getBoundingClientRect();y=r.top}}
  if(p.letra){const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const i=n.data.indexOf(p.letra);if(i<0)continue;const g=document.createRange();g.setStart(n,i);g.setEnd(n,i+p.letra.length);r=g.getBoundingClientRect();
    y=tinta(e,p.letra,r,x);break}}
  return{x:r.left+scrollX+r.width*x,y:y+scrollY}}
function tinta(e,letra,r,x){ // altura de la tinta de una letra bajo las patas: se dibuja aparte y se busca la primera fila pintada
  const s=getComputedStyle(e),f=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,W=Math.ceil(r.width)+8,H=Math.ceil(r.height)*2,c=document.createElement('canvas');c.width=W*2;c.height=H*2;const g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.font=f;
  const m=g.measureText(letra),base=Math.round(r.height*1.4);g.fillText(letra,4,base);const col=Math.max(0,Math.round((4+r.width*x-3)*2)),d=g.getImageData(col,0,12,H*2).data;
  for(let i=3;i<d.length;i+=4)if(d[i]>127){const fila=Math.floor((i/4)/12)/2;return r.top+(r.height-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent))/2+m.fontBoundingBoxAscent-(base-fila)}
  return r.top}
function coloca(){const chico=innerWidth<800;for(const a in B){const p=D.aves[a],l={...p.sitio,...(innerWidth<1000&&p.sitio.estrecho),...(chico&&p.sitio.movil)},s=sitio(l,p.modo),b=B[a];b.hidden=!s;if(!s)continue;
  if(l.pantalla)s.x=document.documentElement.clientWidth;const h=(chico?.88:1)*(l.esc||1)*p.alto,w=h*p.razon;if(l.sobre!=null)s.y-=(1-p.ay)*h+l.sobre;if(p.modo==='posa'||p.modo==='linea')s.y+=1; // hundido 1 px: las patas pisan el borde
  if(!(en&&l.xen))s.y+=l.hunde||0; // borde curvo: un poco más (en inglés cae en el tramo recto)
  b.style.height=h+'px';b.style.width=w+'px';b.style.left=s.x-w*p.ax+'px';b.style.top=s.y-h*p.ay+'px';
  const x=s.x-w*p.ax+w/2;b.classList.toggle('izq',x>innerWidth-90);b.classList.toggle('der',x<90)}}
function cambia(viejo,nuevo,listo){ // funde el elemento nuevo encima del viejo
  const cont=viejo.parentElement;if(getComputedStyle(cont).position==='static')cont.style.position='relative';
  Object.assign(nuevo.style,{position:'absolute',left:viejo.offsetLeft+'px',top:viejo.offsetTop+'px',width:viejo.offsetWidth+'px',height:viejo.offsetHeight+'px',opacity:0});nuevo.classList.add('cruce');viejo.after(nuevo);
  let hecho=false;const fin=()=>{if(hecho)return;hecho=true;if(!nuevo.isConnected)return;nuevo.style.opacity=1;setTimeout(()=>{viejo.remove();nuevo.removeAttribute('style');nuevo.classList.remove('cruce')},quieto?0:460)};listo(fin)}
function pon(a,inicio){if(a===activa&&!inicio)return;activa=a;const c=D.aves[a].color;for(const k in c)raiz.style.setProperty('--'+k,c[k]);
  for(const k in B)B[k].setAttribute('aria-pressed',k===a);
  // el relieve de la portada y del pie lee --relieve-a, --relieve-b, --relieve-c y --relieve-d en cada fotograma: cambia solo, a la vez que la página
  document.querySelectorAll('iframe[src*="figuras3d/"]').forEach(v=>{if(v.classList.contains('cruce'))return v.remove();const u=ruta(a,v.src.split('/').pop()),r=v.getBoundingClientRect();
    if(r.bottom<-600||r.top>innerHeight+900){const n=v.cloneNode(false);n.src=u;n.loading='lazy';v.replaceWith(n);return}
    const n=v.cloneNode(false);n.src=u;n.loading='eager';cambia(v,n,f=>n.addEventListener('load',()=>setTimeout(f,120),{once:true}))});
  try{localStorage.setItem('ave',a)}catch{}}
for(const a in D.aves){const p=D.aves[a],b=document.createElement('button');b.type='button';b.className='pajaro '+p.modo;const t=(en?p.en+': use its colours':p.es+': usar sus colores');b.setAttribute('aria-label',t);b.setAttribute('aria-pressed',a===activa);b.style.setProperty('--ax',p.ax*100+'%');b.style.setProperty('--ay',p.ay*100+'%');
  b.innerHTML=`<i><img ${p.b?'class="con-b"':''} src="/aves/${a}.webp" alt="" draggable="false">${p.b?`<img class="b" src="/aves/${a}-b.webp" alt="" draggable="false">`:''}</i>`;
  b.onclick=()=>{b.classList.remove('salta');void b.offsetWidth;b.classList.add('salta');pon(a)};document.body.append(b);B[a]=b}
if(getComputedStyle(document.body).position==='static')document.body.style.position='relative';
coloca();document.fonts.ready.then(coloca);addEventListener('resize',coloca);addEventListener('load',coloca);new ResizeObserver(coloca).observe(document.body);
let g;try{g=localStorage.getItem('ave')}catch{}const q=new URLSearchParams(location.search).get('ave')||g;if(q&&D.aves[q]&&q!==activa)pon(q);
})();
