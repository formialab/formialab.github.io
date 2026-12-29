// CENA DO TOPO: a impressora faz o símbolo camada por camada e termina no logo completo.
// Desenha só enquanto anima (cerca de 7 s) e depois para, para não gastar bateria.
{
const CAMADAS = [[[0.52,0.6,"255,178,0"]],[[0.449,0.587,"245,168,6"]],[[0.367,0.587,"249,160,4"]],[[0.359,0.587,"247,145,4"]],[[0.359,0.587,"246,127,5"]],[[0.359,0.587,"245,110,10"]],[[0.15,0.209,"188,38,191"],[0.359,0.658,"246,91,22"]],[[0.068,0.209,"171,39,204"],[0.359,0.735,"245,82,40"]],[[0.017,0.209,"152,40,216"],[0.359,0.818,"243,76,64"]],[[0.017,0.209,"134,40,219"],[0.408,0.893,"245,79,65"]],[[0.017,0.209,"120,40,223"],[0.466,0.515,"217,42,126"],[0.546,0.976,"250,94,50"]],[[0.017,0.209,"107,43,225"],[0.619,0.981,"249,97,57"]],[[0.017,0.209,"89,49,227"],[0.512,0.534,"95,30,187"],[0.699,0.981,"249,101,68"]],[[0.017,0.209,"71,58,228"],[0.432,0.536,"89,26,205"],[0.774,0.981,"247,104,82"]],[[0.017,0.209,"49,72,230"],[0.359,0.617,"78,27,214"],[0.857,0.971,"244,113,103"]],[[0.017,0.209,"24,90,231"],[0.359,0.694,"69,29,215"]],[[0.017,0.209,"8,111,233"],[0.359,0.774,"72,35,228"]],[[0.017,0.209,"2,130,231"],[0.386,0.852,"79,40,229"]],[[0.017,0.209,"1,153,232"],[0.471,0.934,"89,45,227"]],[[0.017,0.238,"3,181,236"],[0.549,0.981,"101,53,227"]],[[0.017,0.318,"2,197,240"],[0.631,0.981,"116,67,227"]],[[0.032,0.396,"1,192,241"],[0.711,0.981,"133,81,226"]],[[0.107,0.478,"2,174,243"],[0.796,0.981,"152,100,226"]],[[0.187,0.556,"1,154,243"],[0.876,0.93,"157,109,215"]],[[0.272,0.641,"5,135,244"]],[[0.352,0.718,"11,121,243"]],[[0.437,0.641,"11,115,242"]],[[0.517,0.563,"16,100,212"]]]; // trechos com material em cada camada, de baixo para cima: [início, fim, cor]
const topo=document.querySelector('.topo'),caixa=topo.querySelector('.cena'),tela=caixa.querySelector('canvas'),c=tela.getContext('2d'),denovo=caixa.querySelector('button');
const H=350,EH=172,EW=EH*412/518,BASE=290,N=CAMADAS.length,PASSO=EH/N;
const ENTRA=.5,IMPRIME=4.9,FINAL=1.7,FIM=ENTRA+IMPRIME+FINAL;
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),suave=v=>(v=lim(v),v*v*(3-2*v)),sai=v=>1-(1-lim(v))**3;
let W=0,cx=0,t=0,antes=0,rodando=false,faiscas=[],liso,camadas,quente;
const img=new Image();

function folha(pinta){const f=document.createElement('canvas');f.width=412;f.height=518;const g=f.getContext('2d');g.drawImage(img,0,0,412,518);if(pinta){g.globalCompositeOperation='source-atop';pinta(g)}return f}
function preparar(){
  liso=folha();
  camadas=folha(g=>{const p=518/N/2;for(let y=0;y<518;y+=p){g.fillStyle='rgba(0,0,0,.34)';g.fillRect(0,y+p*.72,412,p*.28);g.fillStyle='rgba(255,255,255,.17)';g.fillRect(0,y,412,p*.22)}});
  quente=folha(g=>{g.fillStyle='#fff3dc';g.fillRect(0,0,412,518)});
}
let vista='';
function medir(){ // a cena tem sempre 350 de altura por dentro; aqui ela cresce ou encolhe para caber na tela
  const l=caixa.clientWidth,h=caixa.clientHeight;if(l<60||h<60)return;const z=parseFloat(getComputedStyle(topo).zoom)||1,d=Math.min((devicePixelRatio||1)*z,2),e=h/H;
  vista=l+'x'+h;W=l/e;cx=W/2;tela.width=Math.round(l*d);tela.height=Math.round(h*d);c.setTransform(d*e,0,0,d*e,0,0)}
function luz(x,y,r,cor,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${cor},${a})`);g.addColorStop(.35,`rgba(${cor},${a*.32})`);g.addColorStop(1,`rgba(${cor},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function bloco(x,y,w,h,r,cor){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fillStyle=cor;c.fill()}
function metal(x,y,w,h,v,...cores){const g=v?c.createLinearGradient(0,y,0,y+h):c.createLinearGradient(x,0,x+w,0);cores.forEach((k,i)=>g.addColorStop(i/(cores.length-1),k));return g}
function parte(f,x,y,w,h,ey){c.drawImage(f,(x/EW)*412,(y/EH)*518,(w/EW)*412,(h/EH)*518,cx-EW/2+x,ey+y,w,h)}

function mesa(a,cor,nx,forca){
  if(a<=0)return;c.save();c.globalAlpha=a;const l=Math.min(W/2-10,190),y=BASE-9;
  c.beginPath();c.moveTo(cx-l*.8,y);c.lineTo(cx+l*.8,y);c.lineTo(cx+l,y+30);c.lineTo(cx-l,y+30);c.closePath();
  c.fillStyle=metal(0,y,0,30,1,'#1a1b2a','#2b2d42');c.fill();c.save();c.clip();
  c.strokeStyle='rgba(160,170,230,.13)';c.lineWidth=1;c.beginPath();
  for(let i=-6;i<=6;i++){c.moveTo(cx+i*l*.8/6,y);c.lineTo(cx+i*l/6,y+30)}
  for(const k of[.18,.42,.7]){c.moveTo(cx-l,y+30*k);c.lineTo(cx+l,y+30*k)}c.stroke();
  c.globalCompositeOperation='lighter';if(forca>0)luz(nx,BASE,120,cor,.6*forca);
  c.restore();
  bloco(cx-l,y+30,l*2,9,3,metal(0,y+30,0,9,1,'#474b69','#12131d'));
  c.fillStyle='rgba(190,200,255,.55)';c.fillRect(cx-l*.8,y,l*1.6,1);c.restore();
}
function portico(y,a){
  if(a<=0)return;c.save();c.globalAlpha=a;const l=Math.min(W/2-24,168);
  for(const s of[-1,1]){const x=cx+s*l-6;
    bloco(x,8,12,BASE+12,4,metal(x,0,12,0,0,'#0e0f18',s<0?'#3d4468':'#4a3b3a','#151622'));
    c.fillStyle=s<0?'rgba(18,200,245,.75)':'rgba(255,135,30,.75)';c.fillRect(s<0?x:x+11,14,1.3,BASE-4)}
  bloco(cx-l-11,y-7,l*2+22,17,5,metal(0,y-7,0,17,1,'#5b6187','#2a2d42','#12131d'));
  c.fillStyle='rgba(0,0,0,.6)';c.fillRect(cx-l,y+1,l*2,2.5);c.fillStyle='rgba(215,222,255,.5)';c.fillRect(cx-l-7,y-6.500,l*2+14,1);
  for(const s of[-1,1])bloco(cx+s*l-12,y-13,24,29,6,metal(0,y-13,0,29,1,'#4b5073','#1a1c2a'));
  c.restore();
}
function cabeca(x,y,cor,a,solta){ // y é a ponta do bico
  if(a<=0)return;c.save();c.globalAlpha=a;
  c.lineCap='round';c.beginPath();c.moveTo(cx+(x-cx)*.35,-6);c.quadraticCurveTo(x+(cx-x)*.2,y-120,x,y-64);
  c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=5;c.stroke();c.strokeStyle=`rgb(${cor})`;c.lineWidth=2.600;c.stroke();
  const q=y-66;
  bloco(x-8,y-17,16,8,2,metal(x-8,0,16,0,0,'#f3b06b','#b2622a','#6c3612'));
  c.beginPath();c.moveTo(x-7,y-9);c.lineTo(x+7,y-9);c.lineTo(x+2,y);c.lineTo(x-2,y);c.closePath();c.fillStyle=metal(x-7,0,14,0,0,'#ffe2a6','#d9963d','#7d4714');c.fill();
  bloco(x-25,q,50,50,11,metal(0,q,0,50,1,'#646b94','#33374f','#171824'));
  bloco(x-22,q+3,44,44,9,metal(x-22,0,44,0,0,'#2c3048','#1a1c2b'));
  c.fillStyle='rgba(225,232,255,.55)';c.fillRect(x-16,q+1,32,1);
  c.beginPath();c.arc(x,q+21,13.500,0,7);c.fillStyle='#090a11';c.fill();c.strokeStyle='#555b80';c.lineWidth=1.500;c.stroke();
  c.save();c.translate(x,q+21);c.rotate(t*17);c.fillStyle='#4b5174';for(let i=0;i<5;i++){c.rotate(Math.PI*.4);c.beginPath();c.ellipse(6.500,0,5.500,2.400,.55,0,7);c.fill()}c.beginPath();c.arc(0,0,3,0,7);c.fillStyle='#8d95c4';c.fill();c.restore();
  bloco(x-15,q+40,30,3.500,2,`rgb(${cor})`);
  c.globalCompositeOperation='lighter';luz(x,q+42,26,cor,.55);if(solta){luz(x,y,46,cor,.85);luz(x,y,13,'255,240,205',1)}
  c.restore();
}
const ARO=[[0,'#5a3fd0'],[.12,'#d62f98'],[.25,'#ff7a12'],[.36,'#ffc60a'],[.5,'#ff6a1c'],[.62,'#ea2f86'],[.75,'#2b58dd'],[.87,'#08cdea'],[1,'#5a3fd0']];
function aro(p,y){
  if(p<=0)return;const r=Math.max(20,Math.min(138,W/2-14));let g;
  if(c.createConicGradient)g=c.createConicGradient(-Math.PI/2,cx,y);else g=c.createLinearGradient(cx-r,y-r,cx+r,y+r);
  for(const[k,v]of ARO)g.addColorStop(k,v);
  c.save();c.strokeStyle=g;c.lineCap='round';c.beginPath();c.arc(cx,y,r,Math.PI/2-Math.PI*p,Math.PI/2+Math.PI*p);
  c.globalAlpha=.16;c.lineWidth=15;c.stroke();c.globalAlpha=.3;c.lineWidth=8;c.stroke();c.globalAlpha=1;c.lineWidth=3.600;c.stroke();
  if(p<1){c.globalCompositeOperation='lighter';for(const s of[-1,1]){const a=Math.PI/2+s*Math.PI*p;luz(cx+Math.cos(a)*r,y+Math.sin(a)*r,26*lim(.35+p*6),'255,235,215',.95*lim(p*9))}}
  c.restore();
}
function solta(x,y,cor,n,v){for(let i=0;i<n&&faiscas.length<90;i++){const a=-Math.PI*Math.random(),k=v*(.35+Math.random());faiscas.push({x,y,cor,vx:Math.cos(a)*k,vy:Math.sin(a)*k,v:1,d:1.1+Math.random()*1.600})}}
function quadro(dt){
  c.clearRect(0,0,W,H);
  const ti=t-ENTRA,pos=lim(ti/IMPRIME)*N,k=Math.min(N-1,Math.floor(pos)),fr=lim(pos-k),pronto=ti>=IMPRIME,f=lim((ti-IMPRIME)/FINAL);
  const ida=k%2===0,seg=CAMADAS[k],ini=seg[0][0]-.05,ult=seg[seg.length-1][1]+.05;
  const rel=ida?ini+(ult-ini)*fr:ult-(ult-ini)*fr,sobe=26*suave(f*1.500),ey=BASE-EH-sobe;
  let nx=cx-EW/2+rel*EW,ny=BASE-(k+suave((fr-.8)*5))*PASSO-PASSO*.6,cor=seg[0][2],flui=false;
  for(const s of seg){if(rel>=s[0]-.02)cor=s[2];if(rel>=s[0]&&rel<=s[1]&&ti>0&&!pronto)flui=true}
  if(ti<0){const e=sai(t/ENTRA);nx=cx-EW/2+ini*EW;ny=ny-120*(1-e)}
  if(pronto)ny-=330*suave(f*1.700);
  const some=1-suave(f*1.800);
  c.save();c.globalCompositeOperation='lighter';luz(cx,ey+EH/2,170,'74,48,220',.26+.2*Math.sin(Math.PI*lim(f*1.500)));c.restore();
  portico(ny-41,some);mesa(some,cor,nx,flui?1:.45);
  const feito=pronto?EH:k*PASSO;
  // reflexo na mesa
  if(some>0&&feito>0){c.save();c.globalAlpha=.2*some;c.beginPath();c.rect(cx-EW,BASE,EW*2,20);c.clip();c.translate(0,2*BASE);c.scale(1,-1);parte(liso,0,EH-Math.min(feito,24),EW,Math.min(feito,24),BASE-EH);c.restore()}
  if(!pronto){c.save();c.globalAlpha=.1;c.drawImage(liso,cx-EW/2,ey,EW,EH);c.restore()}
  if(feito>0){const m=pronto?1-suave(f*2.200):1;
    if(m<1)parte(liso,0,EH-feito,EW,feito,ey);
    if(m>0){c.save();c.globalAlpha=m;parte(camadas,0,EH-feito,EW,feito,ey);c.restore()}}
  if(!pronto&&ti>0){
    const y=EH-(k+1)*PASSO,x0=ida?0:lim(rel)*EW,x1=ida?lim(rel)*EW:EW;
    if(x1-x0>.5){parte(camadas,x0,y,x1-x0,PASSO,ey);c.save();c.globalAlpha=.75;const r=Math.min(x1-x0,34),qx=ida?x1-r:x0;if(r>0)parte(quente,qx,y,r,PASSO,ey);c.globalAlpha=.3;parte(quente,x0,y,x1-x0,PASSO,ey);c.restore()}
    for(let i=1;i<4&&k-i>=0;i++){c.save();c.globalAlpha=.24*(1-(i-1+fr)/3);parte(quente,0,y+i*PASSO,EW,PASSO,ey);c.restore()}
    if(flui&&dt)solta(nx,ny,cor,1,62);
  }
  if(pronto){
    aro(suave((f-.16)/.62),ey+EH/2);
    const b=lim((f-.42)/.5); // brilho que atravessa a peça pronta
    if(b>0&&b<1){const x=(-.3+1.600*b)*EW;c.save();c.beginPath();const X=cx-EW/2+x;c.moveTo(X,ey);c.lineTo(X+26,ey);c.lineTo(X-24,ey+EH);c.lineTo(X-50,ey+EH);c.closePath();c.clip();c.globalAlpha=.62*Math.sin(Math.PI*b);c.drawImage(quente,cx-EW/2,ey,EW,EH);c.restore()}
  }
  cabeca(nx,ny,cor,pronto?1-suave((f-.45)*4):1,flui);
  c.save();c.globalCompositeOperation='lighter';
  faiscas=faiscas.filter(p=>p.v>0);
  for(const p of faiscas){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.v-=p.d*dt;if(p.v<=0)continue;c.globalAlpha=p.v;c.fillStyle=`rgb(${p.cor})`;c.beginPath();c.arc(p.x,p.y,1+p.v*1.300,0,7);c.fill()}
  c.restore();
}
let festa=false;
function anda(agora){
  const dt=Math.min(.05,(agora-(antes||agora))/1000);antes=agora;t+=dt;
  if(!festa&&t>ENTRA+IMPRIME+.78*FINAL){festa=true;const r=Math.max(20,Math.min(138,W/2-14));for(const[i,k]of['8,205,234','214,47,152','255,122,18','255,198,10','90,63,208'].entries())solta(cx+(i-2)*30,BASE-26-EH/2-r+12,k,9,120)}
  if(t>ENTRA+IMPRIME)topo.classList.add('acesa');
  quadro(dt);
  if(t<FIM+.9)requestAnimationFrame(anda);else{rodando=false;t=FIM;faiscas=[];quadro(0);denovo.hidden=false}
}
function comecar(){if(rodando)return;rodando=true;festa=false;t=0;antes=0;faiscas=[];topo.classList.remove('acesa');denovo.hidden=true;requestAnimationFrame(anda)}
img.onload=()=>{
  preparar();medir();
  addEventListener('resize',()=>{if(vista===caixa.clientWidth+'x'+caixa.clientHeight)return;medir();if(!rodando)quadro(0)});
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){t=FIM;topo.classList.add('acesa');quadro(0)}else comecar();
};
denovo.onclick=comecar;
img.src='img/simbolo.webp';
}
