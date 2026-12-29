// O desenho usa uma resolução baixa para manter os pixels bem definidos.
const tela = document.querySelector('canvas');
const ctx = tela.getContext('2d');

// O mapa acompanha a ordem das camadas, inclusive cada galho dos pinheiros.
const CEU=0, TERRA=1, AGUA=2;
let terreno;
const ondas=[];
function superficie(x,y) {
  if(x<0 || y<0 || x>=tela.width || y>=tela.height) return TERRA;
  return terreno[y*tela.width+x];
}

function desenhar() {
  const w = tela.width = Math.round(innerWidth / 3);
  const h = tela.height = Math.round(innerHeight / 3);
  const lago = Math.floor(h * .77);
  terreno=new Uint8Array(w*h);
  ondas.length=0;
  let camada=CEU;
  let semente = 37;
  function sorte() {
    semente = (semente * 16807) % 2147483647;
    return semente / 2147483647;
  }
  function bloco(x,y,l,a,cor) {
    ctx.fillStyle = cor;
    x=Math.floor(x);
    y=Math.floor(y);
    ctx.fillRect(x,y,l,a);
    if(camada===CEU) return;
    const inicio=Math.max(0,x), fim=Math.min(w,x+l);
    if(fim<=inicio) return;
    for(let linha=Math.max(0,y);linha<Math.min(h,y+a);linha++){
      terreno.fill(camada,linha*w+inicio,linha*w+fim);
    }
  }
  const ceu = ctx.createLinearGradient(0,0,0,lago);
  ['#18183f','#35377c','#8564c3','#f299cd','#ffceae'].forEach((cor,i)=>ceu.addColorStop(i/4,cor));
  bloco(0,0,w,h,ceu);
  for(let i=0;i<w*h/340;i++) {
    const x=sorte()*w, y=sorte()*h*.54;
    bloco(x,y,1,1,'#ffe5ff');
    if(i%13===0) {
      bloco(x-1,y,3,1,'#ffdcf8');
      bloco(x,y-2,1,5,'#ffdcf8');
    }
  }
  // Lua crescente
  const r=Math.min(w*.061,h*.073);
  for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++) {
    const d=Math.hypot(x,y);
    if(d<r && Math.hypot(x-r*.46,y+r*.28)>r*.87)
      bloco(.165*w+x,h*.22+y,1,1,'#fff1d3');
  }
  for(let i=0;i<32;i++) {
    const x=sorte()*w,y=(.4+sorte()*.32)*h;
    for(let j=0;j<6;j++) bloco(x+sorte()*28-14,y+sorte()*4,Math.ceil(sorte()*32),1,'#ffc4d94d');
  }
  // Três camadas de montanhas e pinheiros
  camada=TERRA;
  for(let k=0;k<3;k++) {
    let ruido=0;
    for(let x=0;x<w;x++) {
      ruido=ruido*.88+sorte()*2-1;
      const pico=Math.abs(((x/w*3.6+k*.32+.23)%1)-.5);
      const y=h*(.46+k*.098+pico*(.37-k*.08))+ruido;
      const cor=['#8264ac','#50478e','#2d316a'][k];
      bloco(x,y,1,Math.ceil(lago-y)+1,cor);
      if(k===0 && pico<.11) bloco(x,y,1,Math.ceil((.11-pico)*h*.18+sorte()*2),'#ffd1e2');
      if(k===2 && sorte()<.38) pinheiro(x,y,4+sorte()*10,cor);
    }
  }
  function pinheiro(x,y,altura,cor) {
    for(let j=0;j<altura;j++) {
      const raio=Math.floor(j*.19*(.6+(j%5)*.1));
      bloco(x-raio,y-altura+j,2*raio+1,1,cor);
    }
  }
  camada=AGUA;
  for(let y=lago;y<h;y++) {
    bloco(0,y,w,1,'#484889');
    for(let i=0;i<w/12;i++) bloco(sorte()*w,y,Math.ceil(sorte()*20),1,sorte()<.4?'#ba93db77':'#26245566');
  }
  camada=TERRA;
  for(let x=0;x<w;x++) {
    const borda=Math.abs(x/w-.5)*2;
    const y=h*(1.05-.19*borda**3)+Math.sin(x*.07)*3;
    bloco(x,y,1,h,'#171933');
    if(sorte()<.26) pinheiro(x,y,h*(.03+sorte()*.25*borda**4),'#171933');
  }
}
desenhar();
window.addEventListener('resize',desenhar);
