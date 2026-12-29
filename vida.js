// Guarda o cenário pronto para redesenhar só os efeitos a cada quadro.
const fundo = document.createElement('canvas');
const gato = buscar('.gato');
const controle = buscar('#movimento');
let pausa = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tempo = 0, ultimo = 0, quadro, soneca;
let estrelas = [], reflexos = [];

function preparar() {
  fundo.width = tela.width;
  fundo.height = tela.height;
  fundo.getContext('2d').drawImage(tela,0,0);
  const pontos = n => Array.from({length:n},()=>[Math.random(),Math.random(),Math.random()*6.28]);
  estrelas = pontos(Math.ceil(tela.width/3));
  reflexos = pontos(Math.ceil(tela.width/4));
}
preparar();
window.addEventListener('resize',preparar);

// As ondas são desenhadas no mesmo espaço de pixels que o lago.
function desenharOndas() {
  ctx.fillStyle='#fff5e4';
  for(let i=ondas.length-1;i>=0;i--){
    const onda=ondas[i];
    const idade=tempo-onda.inicio;
    if(idade>1.46){ ondas.splice(i,1); continue; }
    for(let anel=0;anel<3;anel++){
      const t=(idade-anel*.18)/1.1;
      if(t<0 || t>=1) continue;
      const raio=1+26*t;
      ctx.globalAlpha=.9*(1-t);
      let anterior=-1;
      for(let a=0;a<2*Math.PI;a+=.8/raio){
        const x=Math.round(onda.x+raio*Math.cos(a));
        const y=Math.round(onda.y+raio*.27*Math.sin(a));
        const indice=y*tela.width+x;
        if(indice!==anterior && superficie(x,y)===AGUA) ctx.fillRect(x,y,1,1);
        anterior=indice;
      }
    }
  }
  ctx.globalAlpha=1;
}

function animar(agora) {
  quadro = requestAnimationFrame(animar);
  if (agora-ultimo < 33) return;
  tempo += Math.min(agora-ultimo,70)/1000;
  ultimo = agora;
  const w=tela.width, h=tela.height;
  ctx.drawImage(fundo,0,0);
  function pixel(x,y,l,a,cor,opacidade) {
    ctx.fillStyle=cor;
    ctx.globalAlpha=opacidade;
    ctx.fillRect(Math.round(x),Math.round(y),l,a);
  }
  for(const [u,v,f] of estrelas) {
    const luz=.5+.5*Math.sin(tempo*2+f);
    pixel(u*w,v*h*.48,1,1,'#fffddd',luz);
    if(luz>.8) {
      pixel(u*w-1,v*h*.48,3,1,'white',(luz-.8)*4);
      pixel(u*w,v*h*.48-2,1,5,'white',(luz-.8)*4);
    }
  }
  // Estrela cadente alternando os lados do céu
  const fase=tempo%6;
  if(fase<1.65) {
    const x=w*(Math.floor(tempo/6)%2 ? .33 : .98)-fase*w*.19;
    for(let i=0;i<28;i++)
      pixel(x+i,h*(.04+fase*.16)-i*.55,2,1,'#ffecd9',(1-i/28)*Math.sin(fase*Math.PI/1.65));
  }
  for(const [u,v,f] of reflexos) {
    const rx=Math.round(u*w+Math.sin(tempo+f)*5), ry=Math.round(h*(.78+v*.21));
    for(let j=0;j<3+Math.round(f);j++){
      if(superficie(rx+j,ry)===AGUA) pixel(rx+j,ry,1,1,'#ffd9f2',.27+.25*Math.cos(tempo*2+f));
    }
    if(f<2) {
      const x=u*w+Math.cos(tempo*.7+f)*8, y=h*(.64+.34*v)+Math.sin(tempo+u*18)*6;
      pixel(x-1,y-1,3,3,'#ffda86',.09);
      pixel(x,y,1,1,'#fff4ad',.55+.43*Math.sin(tempo*2+u*18));
    }
  }
  desenharOndas();
}

function movimento() {
  cancelAnimationFrame(quadro);
  document.body.classList.toggle('pausada',pausa);
  controle.textContent=pausa?'▶':'Ⅱ';
  controle.title=pausa?'Ativar animações':'Pausar animações';
  controle.setAttribute('aria-label',controle.title);
  if(!pausa) quadro=requestAnimationFrame(animar);
  else {
    ondas.length=0;
    ctx.drawImage(fundo,0,0);
    document.querySelectorAll('.particula').forEach(p=>p.remove());
  }
}
controle.onclick=()=>{ pausa=!pausa; movimento(); };
movimento();

function repetir(elemento,classe) {
  elemento.classList.remove(classe);
  void elemento.offsetWidth;
  elemento.classList.add(classe);
}

function soltar(origem,simbolo,total) {
  if(pausa) return;
  const r=origem.getBoundingClientRect();
  for(let i=0;i<total;i++) {
    const p=document.createElement('span');
    p.className='particula';
    p.setAttribute('aria-hidden','true');
    p.textContent=simbolo;
    p.style.cssText='position:fixed;pointer-events:none;z-index:4;color:'+
      ['#ffafd2','#fff4ba','#d6c4ff'][i%3]+';left:'+(r.left+r.width/2-7)+'px;top:'+r.top+'px';
    document.body.append(p);
    const dx=(Math.random()-.5)*(total>4?125:60);
    const dy=25+Math.random()*(total>4?70:27);
    const voo=p.animate([
      {opacity:1,transform:'scale(.6)'},
      {opacity:1,transform:'translate('+dx*.6+'px,-'+dy*.55+'px) scale(1.2)',offset:.5},
      {opacity:0,transform:'translate('+dx+'px,-'+dy+'px) scale(.6)'}
    ],{duration:550+Math.random()*350,easing:'ease-out'});
    voo.onfinish=()=>p.remove();
  }
}

gato.onclick=()=>{
  clearTimeout(soneca);
  repetir(gato,'acordada');
  soltar(gato,'♥',4);
  soneca=setTimeout(()=>gato.classList.remove('acordada'),1800);
};

function reagir(tecla) {
  if(pausa) return;
  const botao=Array.from(buscar('#teclas').children).find(b=>b.textContent===tecla);
  if(botao) repetir(botao,'pressionada');
  if(tecla==='=' && operador && !novo && !(operador==='÷' && Number(numero)===0)) {
    repetir(buscar('section'),'concluida');
    soltar(botao,'✦',10);
  }
}
