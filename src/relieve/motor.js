// Relieve de columnas en tiempo real (WebGL2, sin librerías). Réplica de portada3d/nuevas/portada-relieves/relieve.py:
// misma cámara, mismas columnas y misma luz (un sol ancho y cielo blanco). Las sombras y la luz del cielo se calculan
// en un mapa de luz por columna (16 x 8 puntos), así que el coste no depende de la resolución de la pantalla.
import { NX, NY, NORMA } from './datos.js';

const RAD = Math.PI / 180, AZ = -25 * RAD, EL = 40 * RAD;
export const DER = [Math.cos(AZ), Math.sin(AZ), 0];                                                     // derecha de la pantalla
export const ARR = [-Math.sin(AZ) * Math.sin(EL), Math.cos(AZ) * Math.sin(EL), Math.cos(EL)];           // arriba
const HACIA = [Math.sin(AZ) * Math.cos(EL), -Math.cos(AZ) * Math.cos(EL), Math.sin(EL)];                // hacia la cámara
const LADO = 0.43, BISEL = 0.09, TX = 16, TY = 8;                                                       // medio ancho de la columna, bisel, puntos de luz por columna
export const MAX_ROTULOS = 6, FILA_U = 8, FILA_V = 2;                                                   // rótulos: filas del atlas de 8 x 2 columnas

const CAB = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
// celda: altura, mezcla entre los dos datos, fusión con las vecinas, código (rótulo * 16 + lados que se funden)
const LUZ_V = `${CAB}
layout(location=0) in vec2 q; layout(location=1) in vec2 ij; flat out ivec2 c;
void main(){ c=ivec2(ij); vec2 p=(ij+q)*vec2(${TX}.,${TY}.)/vec2(${NX * TX}.,${NY * TY}.); gl_Position=vec4(p*2.-1.,0.,1.); }`;
const LUZ_F = `${CAB}
flat in ivec2 c; out vec4 o; uniform sampler2D celda; uniform float hmax;
const float W=${LADO}, PI=3.14159265;
const vec3 SOL=normalize(vec3(-.62,-.3,.72));
float alt(ivec2 k){ return any(lessThan(k,ivec2(0)))||k.x>=${NX}||k.y>=${NY} ? 0. : texelFetch(celda,k,0).r; }
// tangente del horizonte que ve el punto p (coordenadas de la columna) hacia el rumbo d; y crece hacia el norte y j hacia el sur
float horizonte(vec3 p, vec2 d, int pasos, float corta){
  vec2 inv=1./max(abs(d),vec2(1e-4)); vec2 s=sign(d); ivec2 k=ivec2(0); vec2 t=(.5-s*p.xy)*inv; float m=0.;
  for(int n=0;n<pasos;n++){
    if(t.x<t.y){ k.x+=int(s.x); t.x+=inv.x; } else { k.y+=int(s.y); t.y+=inv.y; }
    vec2 r=vec2(k)-p.xy; vec2 a=(s*r-W)*inv, b=(s*r+W)*inv; float e=max(max(a.x,a.y),0.), f=min(b.x,b.y);
    if(e<f){ float h=alt(c+ivec2(k.x,-k.y))-p.z; if(h>0.) m=max(m,h/max(e,.02)); }
    if((hmax-p.z)<min(t.x,t.y)*max(corta,m)) break;
  }
  return m;
}
void main(){
  ivec2 f=ivec2(gl_FragCoord.xy)-c*ivec2(${TX},${TY}); float h=alt(c); vec3 p,n;
  if(f.x<8){ p=vec3((vec2(f)/7.-.5)*2.*W,h); n=vec3(0,0,1); }
  else { bool x=f.x<12; float u=(float(f.x-(x?8:12))/3.-.5)*2.*W; float v=alt(c+(x?ivec2(-1,0):ivec2(0,1)));
    float z0=max(0.,min(v,h)-.7); float z=mix(z0,h,float(f.y)/7.); p=x?vec3(-W,u,z):vec3(u,-W,z); n=x?vec3(-1,0,0):vec3(0,-1,0); }
  // Sol: disco de 10 grados de radio, en cinco franjas verticales
  float el=asin(SOL.z), az=atan(SOL.y,SOL.x), s=0., w=0.;
  for(int i=0;i<5;i++){ float x=(float(i)-2.)*.4; float e=.1745*sqrt(1.-x*x); float a=az+x*.1745/cos(el); float H=atan(horizonte(p,vec2(cos(a),sin(a)),20,.72)); s+=e*clamp((el+e-H)/(2.*e),0.,1.); w+=e; }
  s/=w;
  // Cielo: parte visible, pesada por el coseno con la cara
  float g=0.;
  if(n.z>.5){ for(int i=0;i<8;i++){ float a=(float(i)+.5)*PI/4.; float m=horizonte(p,vec2(cos(a),sin(a)),7,.12); g+=m*m/(1.+m*m); } g=1.-g/8.; }
  else { float a0=atan(n.y,n.x), q=0.; for(int i=0;i<4;i++){ float b=(float(i)-1.5)*PI/4.; float H=atan(horizonte(p,vec2(cos(a0+b),sin(a0+b)),7,.12)); float k=cos(b); g+=k*(PI/2.-H-.5*sin(2.*H)); q+=k*PI/2.; } g/=q; }
  o=vec4(s,g,0.,1.);
}`;
const COL_V = `${CAB}
layout(location=0) in vec3 n; layout(location=1) in vec3 s; layout(location=2) in vec2 ij;
uniform sampler2D celda, norma, rampa; uniform vec4 vista; uniform vec2 centro; uniform ivec2 dato; uniform vec4 rot[${MAX_ROTULOS}]; uniform vec4 rotc[${MAX_ROTULOS}];
out vec3 N; out vec2 loc; out float z; out vec3 tono; flat out ivec2 c; flat out vec3 zs; out vec3 letra;
const vec3 R=vec3(${DER.join(',')}), U=vec3(${ARR.join(',')}), D=vec3(${HACIA.join(',')});
float alt(ivec2 k){ return any(lessThan(k,ivec2(0)))||k.x>=${NX}||k.y>=${NY} ? 0. : texelFetch(celda,k,0).r; }
vec3 color(float v,int k){ return texture(rampa,vec2((clamp(v,0.,1.)*127.+.5)/128.,(float(k)+.5)/4.)).rgb; }
void main(){
  if(ij.x<0.){ c=ivec2(0); N=vec3(0.,0.,-1.); loc=vec2(0.); z=0.; zs=vec3(1.); letra=vec3(0.,0.,-1.); tono=color(.12,dato.y); vec3 G=vec3(s.xy*60.,-.02)-vec3(0.,0.,3.); gl_Position=vec4((vec2(dot(G,R),dot(G,U))-centro)*vista.xy,-dot(G,D)*.008,1.); return; }
  c=ivec2(ij); vec4 q=texelFetch(celda,c,0); int cod=int(floor(q.a)), g=cod/16-1;
  vec2 f=vec2(s.x>0.?(cod&1):((cod>>1)&1), s.y>0.?((cod>>2)&1):((cod>>3)&1))*q.b;
  float r=min(${BISEL},q.r*.5); vec3 m=normalize(vec3(n.xy*(1.-f),n.z+f.x*f.y*.02+max(f.x,f.y)*.004));
  vec2 A=mix(vec2(${LADO}),vec2(.5+r),f); vec3 p=vec3(s.xy*(A-r)+r*m.xy, s.z>.5?q.r-r+r*m.z:0.);
  loc=p.xy; z=p.z; N=m; zs=vec3(q.r,max(0.,min(alt(c+ivec2(-1,0)),q.r)-.7),max(0.,min(alt(c+ivec2(0,1)),q.r)-.7));
  vec4 v=texelFetch(norma,c,0)+fract(q.a)-.25;
  tono=mix(color(v[dato.x],dato.x),color(v[dato.y],dato.y),q.g);
  letra=vec3(0.,0.,-1.);
  if(g>=0){ tono=mix(tono,rotc[g].rgb,q.b); letra=vec3((ij.x-rot[g].x+.5+p.x)/${FILA_U}.,(float(g)+(ij.y-rot[g].y+.5-p.y)/${FILA_V}.)/${MAX_ROTULOS}.,rot[g].z); }
  vec3 P=vec3(ij.x-${NX / 2}.,${NY / 2}.-ij.y,0.)+p-vec3(0.,0.,3.);
  gl_Position=vec4((vec2(dot(P,R),dot(P,U))-centro)*vista.xy,-dot(P,D)*.008,1.);
}`;
const COL_F = `${CAB}
in vec3 N; in vec2 loc; in float z; in vec3 tono; flat in ivec2 c; flat in vec3 zs; in vec3 letra; out vec4 o;
uniform sampler2D luz, texto; uniform float lz[10]; uniform vec3 tinta[2]; uniform vec4 rotc[${MAX_ROTULOS}]; uniform vec4 marco; uniform vec4 velo; uniform vec4 velo2; uniform vec3 fondo;
const vec3 SOL=normalize(vec3(-.62,-.3,.72)); const vec2 TAM=vec2(${NX * TX}.,${NY * TY}.);
vec3 lin(vec3 k){ return mix(k/12.92,pow((k+.055)/1.055,vec3(2.4)),step(.04045,k)); }
vec3 srgb(vec3 k){ return mix(k*12.92,1.055*pow(max(k,1e-5),vec3(1./2.4))-.055,step(.0031308,k)); }
void main(){
  vec3 n=normalize(N); vec3 w=vec3(max(-n.x,0.),max(-n.y,0.),max(n.z,0.)); w=w*w+.003; w/=w.x+w.y+w.z;   // el resto evita píxeles negros en los cantos que miran hacia atrás
  vec2 b=vec2(c)*vec2(${TX}.,${TY}.), k=clamp(loc/${LADO}*.5+.5,0.,1.);
  vec2 lt=texture(luz,(b+.5+k*7.)/TAM).rg;
  vec2 lx=texture(luz,(b+vec2(8.5+k.y*3.,.5+7.*clamp((z-zs.y)/max(zs.x-zs.y,.05),0.,1.)))/TAM).rg;
  vec2 ly=texture(luz,(b+vec2(12.5+k.x*3.,.5+7.*clamp((z-zs.z)/max(zs.x-zs.z,.05),0.,1.)))/TAM).rg;
  vec3 t=tono; float tt=0.;
  if(letra.z>0.){ float a=texture(texto,letra.xy).r*smoothstep(.9,1.,n.z)*letra.z; tt=a; t=mix(t,tinta[int(rotc[int(letra.y*${MAX_ROTULOS}.)].a+.5)],a); }
  vec3 a=lin(t); float s=dot(w,vec3(lx.r,ly.r,lt.r)); float ga=w.z*lt.g, gp=w.x*lx.g+w.y*ly.g;
  float wp=w.x+w.y, ab=1.-lt.g;   // rebotes: toman el color de la columna, como entre vecinas parecidas
  vec3 e=vec3(lz[0]*s*max(dot(n,SOL),0.)+lz[1]*(ga+.5*gp)) + a*(w.z*ab*(lz[2]+lz[3]*lt.g)+lz[4]*gp+lz[5]*wp) + a*a*(lz[6]*w.z*ab+lz[7]*wp);
  if(n.z<-.5) e=vec3(.35);
  vec3 q=srgb(a*e+lz[8]*w.z*lt.g+lz[9]*gp);   // y un brillo leve del barniz
  vec2 x=(gl_FragCoord.xy-marco.xy)*marco.zw;   // 0 a 1 en la caja, y hacia arriba
  float v=smoothstep(0.,1.,clamp((x.y-velo.x)/max(velo.y-velo.x,1e-4),0.,1.))*smoothstep(0.,1.,clamp((velo.w-x.y)/max(velo.w-velo.z,1e-4),0.,1.));
  float l=clamp((x.x-velo2.x)/max(velo2.y-velo2.x,1e-4),0.,1.); v*=mix(velo2.z,1.,l*l*(3.-2.*l));
  v=mix(v,sqrt(v),tt);   // la cifra se vela menos que su columna, para que se siga leyendo
  // Se funde con el color de la página (lienzo opaco); una pizca de grano evita escalones en el degradado
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; o=vec4(mix(fondo,clamp(q,0.,1.),v)+g/255.,1.);
}`;

// Malla de una columna: cuatro esquinas redondeadas, bisel de tres pasos arriba, sin base ni caras que la cámara no ve
function malla(k = 3) {
  const n = [], s = [], ind = [], M = k + 1, S = 4 * M;
  const pon = (a, nz, h, sx, sy, arriba) => { n.push(Math.cos(a) * h, Math.sin(a) * h, nz); s.push(sx, sy, arriba); };
  for (let r = 0; r < k + 2; r++) for (let e = 0; e < 4; e++) for (let i = 0; i < M; i++) {
    const a = (e * 90 + (i * 90) / k) * RAD, b = r ? ((r - 1) / k) * 90 * RAD : 0;
    pon(a, Math.sin(b), Math.cos(b), e === 0 || e === 3 ? 1 : -1, e < 2 ? 1 : -1, r ? 1 : 0);
  }
  for (let r = 0; r < k + 1; r++) for (let i = 0; i < S; i++) {
    const j = (i + 1) % S, m = ((i + 0.5) / S) * 360 - 45 / M, v = HACIA[0] * Math.cos(m * RAD) + HACIA[1] * Math.sin(m * RAD);
    if (r === 0 && v < -0.25) continue;
    ind.push(r * S + i, r * S + j, (r + 1) * S + j, r * S + i, (r + 1) * S + j, (r + 1) * S + i);
  }
  for (let i = 1; i < S - 1; i++) ind.push((k + 1) * S, (k + 1) * S + i, (k + 1) * S + i + 1);
  return { n: new Float32Array(n), s: new Float32Array(s), ind: new Uint16Array(ind) };
}

export function crea(lienzo, { antialias = true } = {}) {
  // Sin gráfica el navegador lo dibujaría con el procesador, a tirones: mejor null y la imagen fija
  const gl = lienzo.getContext('webgl2', { antialias, alpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); gl.attachShader(p, h); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((h) => gl.getShaderInfoLog(h)).join('\n'));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    return { p, u };
  };
  const pl = prog(LUZ_V, LUZ_F), pc = prog(COL_V, COL_F);
  const tex = (i, int, w, h, fmt, tipo, dat, filtro = gl.NEAREST) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, fmt, tipo, dat);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filtro], [gl.TEXTURE_MAG_FILTER, filtro === gl.NEAREST ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const celdas = new Float32Array(NX * NY * 4), norma = Uint8Array.from(atob(NORMA), (c) => c.charCodeAt(0));
  tex(0, gl.RGBA32F, NX, NY, gl.RGBA, gl.FLOAT, celdas); tex(1, gl.RGBA8, NX, NY, gl.RGBA, gl.UNSIGNED_BYTE, norma);
  tex(2, gl.RGBA8, 128, 4, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR);
  const tl = tex(3, gl.RG8, NX * TX, NY * TY, gl.RG, gl.UNSIGNED_BYTE, null, gl.LINEAR);
  const PX = 96, AW = FILA_U * PX, AH = FILA_V * PX;
  tex(4, gl.RGBA8, AW, AH * MAX_ROTULOS, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
  const ani = gl.getExtension('EXT_texture_filter_anisotropic'); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tl, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const buf = (tipo, dat, uso = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, dat, uso); return b; };
  const at = (i, n, div = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(i, div); };
  const ij = new Float32Array(NX * NY * 2 + 2), bij = buf(gl.ARRAY_BUFFER, ij, gl.DYNAMIC_DRAW);
  const vl = gl.createVertexArray(); gl.bindVertexArray(vl); buf(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); at(0, 2); gl.bindBuffer(gl.ARRAY_BUFFER, bij); at(1, 2, 1);
  const m = malla(), vc = gl.createVertexArray(); gl.bindVertexArray(vc); buf(gl.ARRAY_BUFFER, m.n); at(0, 3); buf(gl.ARRAY_BUFFER, m.s); at(1, 3); gl.bindBuffer(gl.ARRAY_BUFFER, bij); at(2, 2, 1); buf(gl.ELEMENT_ARRAY_BUFFER, m.ind); gl.bindVertexArray(null);
  gl.enable(gl.DEPTH_TEST); gl.useProgram(pl.p); gl.uniform1i(pl.u.celda, 0); gl.useProgram(pc.p);
  for (const [k, v] of Object.entries({ celda: 0, norma: 1, rampa: 2, luz: 3, texto: 4 })) gl.uniform1i(pc.u[k], v);
  const rot = new Float32Array(MAX_ROTULOS * 4), rotc = new Float32Array(MAX_ROTULOS * 4); let n = 0;
  const lt = typeof document !== 'undefined' && document.createElement('canvas'); if (lt) { lt.width = AW; lt.height = AH; }
  return {
    gl, celdas, norma, rot, rotc, PX,
    // columnas que se dibujan: lista plana de i, j, de delante hacia atrás
    visibles(lista) { n = lista.length / 2; ij.set(lista); ij[lista.length] = ij[lista.length + 1] = -1; gl.bindBuffer(gl.ARRAY_BUFFER, bij); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ij, 0, lista.length + 2); },
    rampa(bytes) { gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, 4, gl.RGBA, gl.UNSIGNED_BYTE, bytes); },
    // dibuja(g, unidad): pinta en blanco sobre negro la fila k del atlas
    rotulo(k, dibuja) {
      const g = lt.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, AW, AH); g.fillStyle = '#fff'; dibuja(g, PX);
      gl.activeTexture(gl.TEXTURE4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, k * AH, gl.RGBA, gl.UNSIGNED_BYTE, lt); gl.generateMipmap(gl.TEXTURE_2D);
    },
    // e: ancho y alto en px, esc (px por columna), centro (en columnas), dato [a, b], tinta, velo, velo2, hmax
    pinta(e) {
      gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RGBA, gl.FLOAT, celdas);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, NX * TX, NY * TY); gl.disable(gl.DEPTH_TEST); gl.useProgram(pl.p); gl.uniform1f(pl.u.hmax, e.hmax);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(vl); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.bindTexture(gl.TEXTURE_2D, tl); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, e.ancho, e.alto); gl.enable(gl.DEPTH_TEST); const p = e.fondo || [0.984, 0.98, 0.965]; gl.clearColor(p[0], p[1], p[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const u = pc.u; gl.useProgram(pc.p); gl.uniform4f(u.vista, (2 * e.esc) / e.ancho, (2 * e.esc) / e.alto, 0, 0); gl.uniform2f(u.centro, e.centro[0], e.centro[1]);
      gl.uniform2i(u.dato, e.dato[0], e.dato[1]); gl.uniform1fv(u.lz, e.sol || LUZ); gl.uniform3fv(u.tinta, e.tinta); gl.uniform3fv(u.fondo, p); gl.uniform4fv(u.rot, rot); gl.uniform4fv(u.rotc, rotc);
      gl.uniform4f(u.marco, 0, 0, 1 / e.ancho, 1 / e.alto); gl.uniform4fv(u.velo, e.velo || [-2, -1, 2, 3]); gl.uniform4fv(u.velo2, e.velo2 || [-2, -1, 1, 0]);
      gl.bindVertexArray(vc); gl.drawElementsInstanced(gl.TRIANGLES, m.ind.length, gl.UNSIGNED_SHORT, 0, n + 1);   // la última es el suelo
    },
  };
}
// Pesos de la luz, ajustados por mínimos cuadrados contra los cuatro fotogramas de Blender (portada3d/relieve-vivo/puerta.py)
export const LUZ = [0.6793, 0.54, 0.324, 0, 0.1645, 0, 0, 0.3059, 0.003, 0.0195];
