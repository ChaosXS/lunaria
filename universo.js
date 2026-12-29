// O modo de exploração preserva a conta em andamento.
const modo = buscar('#modo'), mapa = buscar('#mapa'), missao = buscar('#missao');
const amiga = buscar('#amiga'), cor = buscar('#cor'), principal = buscar('main');
const mundos = [['Lilás','none'],['Aurora','hue-rotate(-75deg) saturate(1.3)'],['Rosa','hue-rotate(55deg)'],['Dourado','hue-rotate(100deg) saturate(1.3)']];
let mundo=0, faseAtual=0, passos;
const desenhos = [
  [[50,30],[70,15],[91,32],[83,56],[50,86],[17,56],[9,32],[30,15]],
  [[50,7],[62,36],[94,38],[69,58],[77,89],[50,72],[23,89],[31,58],[6,38],[38,36]],
  [[12,16],[37,32],[63,32],[88,16],[92,59],[75,80],[50,87],[25,80],[8,59]]
];
const nomes = ['Coração','Estrela','Celeste'];
const ligadas = new Set();
amiga.append(gato.querySelector('svg').cloneNode(true));
amiga.classList.add('acordada');
amiga.onclick=()=>{ repetir(amiga,'acordada'); soltar(amiga,'♥',5); };
cor.onclick=()=>{
  mundo=(mundo+1)%mundos.length;
  cor.textContent='☾　'+mundos[mundo][0];
  tela.style.filter=mundos[mundo][1];
};
function alternar(){
  const ativo=principal.hidden=!principal.hidden;
  buscar('aside').hidden=!ativo;
  document.body.classList.toggle('explorar',ativo);
  modo.textContent=ativo?'←　Calculadora':'✦　Explorar o céu';
  window.scrollTo(0,0);
  if(!ativo) exibir();
}
modo.onclick=alternar;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && principal.hidden) alternar();
});

// Cada estrela acende os segmentos até as vizinhas já escolhidas.
function ligar(){
  const pontos=desenhos[faseAtual];
  let linhas='';
  pontos.forEach((p,i)=>{
    const j=(i+1)%pontos.length;
    if(ligadas.has(i) && ligadas.has(j)) linhas+='M'+p.join(' ')+' L'+pontos[j].join(' ')+' ';
  });
  mapa.querySelector('svg').innerHTML='<path d="'+linhas+'"/>';
  missao.textContent='Toque nas estrelas　'+ligadas.size+' / '+pontos.length;
  if(ligadas.size===pontos.length){
    missao.textContent='✦ '+nomes[faseAtual]+'!';
    const proxima=document.createElement('button');
    proxima.id='proxima';
    proxima.textContent=faseAtual===2?'Jogar de novo':'Próximo desenho';
    proxima.onclick=()=>{faseAtual=(faseAtual+1)%desenhos.length; montar();};
    missao.append(proxima);
    soltar(amiga,'♥',10);
    soltar(mapa,'✦',12);
  }
}
function montar(){
  ligadas.clear();
  mapa.querySelectorAll('button').forEach(b=>b.remove());
  desenhos[faseAtual].forEach(([x,y],i)=>{
    const b=document.createElement('button');
    b.className='estrela';
    b.textContent='✦';
    b.setAttribute('aria-label','Estrela '+(i+1));
    b.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.37+'s';
    b.onclick=()=>{
      ligadas.add(i);
      b.disabled=true;
      soltar(b,'✧',4);
      ligar();
    };
    mapa.append(b);
  });
  ligar();
}
montar();

// O cenário responde ao toque mesmo com a calculadora aberta.
document.body.addEventListener('click',e=>{
  if(e.target!==document.body) return;
  const x=e.clientX, y=e.clientY;
  if(principal.hidden){
    amiga.style.left=Math.max(48,Math.min(innerWidth-48,x))+'px';
    amiga.classList.add('andando');
    clearTimeout(passos);
    passos=setTimeout(()=>amiga.classList.remove('andando'),850);
  }
  if(pausa) return;
  const area=tela.getBoundingClientRect();
  const px=Math.floor((x-area.left)*tela.width/area.width);
  const py=Math.floor((y-area.top)*tela.height/area.height);
  const local=superficie(px,py);
  if(local===AGUA){
    if(ondas.length>=16) ondas.shift();
    ondas.push({x:px,y:py,inicio:tempo});
    return;
  }
  if(local!==CEU) return;
  const el=document.createElement('i');
  el.className='efeito cometa';
  el.style.left=x+'px';
  el.style.top=y+'px';
  document.body.append(el);
  const animacao=el.animate([
    {transform:'translate(165px,-104px)',opacity:0},
    {transform:'translate(0,0)',opacity:1,offset:.68},
    {transform:'translate(-62px,39px)',opacity:0}
  ],{duration:680,fill:'both'});
  animacao.onfinish=()=>el.remove();
});
