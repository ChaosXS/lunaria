const buscar = seletor => document.querySelector(seletor);
const visor = buscar('output');
const painel = buscar('dialog');
const operacoes = {
  '+': (a,b) => a+b,
  '−': (a,b) => a-b,
  '×': (a,b) => a*b,
  '÷': (a,b) => a/b
};
let numero = '0', anterior = null, operador = '', novo = false, detalhe = '';
let historico = [];
try {
  historico = JSON.parse(localStorage.getItem('lunaria')) || [];
} catch { /* O histórico também funciona em memória. */ }

function salvar() {
  try { localStorage.setItem('lunaria', JSON.stringify(historico)); } catch {}
}

function formatar(valor) {
  return String(valor).replace('.',',').replace('-', '−');
}

function exibir() {
  buscar('#conta').textContent = operador ? formatar(anterior)+' '+operador : detalhe;
  visor.textContent = formatar(numero);
  visor.style.fontSize = '44px';
  while (visor.scrollWidth > visor.clientWidth && parseInt(visor.style.fontSize)>16)
    visor.style.fontSize = parseInt(visor.style.fontSize)-1+'px';
}

function reiniciar(valor='0') {
  numero=valor;
  anterior=null;
  operador='';
  detalhe='';
  novo=false;
}

// Arredonda a precisão interna para evitar resultados como 0,30000000000000004.
function resultado(valor) {
  if (!Number.isFinite(valor)) {
    reiniciar('Erro');
    detalhe='Resultado fora do limite';
    return;
  }
  numero=String(Number(valor.toPrecision(14)));
}

function calcular() {
  const b=Number(numero);
  if (operador==='÷' && b===0) {
    reiniciar('Erro');
    detalhe='Não dá para dividir por zero';
    return;
  }
  detalhe=formatar(anterior)+' '+operador+' '+formatar(numero)+' =';
  resultado(operacoes[operador](anterior,b));
  operador='';
  anterior=null;
  novo=true;
  if (numero==='Erro') return;
  historico.unshift({conta:detalhe, valor:numero});
  historico=historico.slice(0,30);
  salvar();
}

function digitar(tecla) {
  if (tecla==='AC') return reiniciar();
  if (numero==='Erro') {
    reiniciar();
    if (!/^[0-9,]$/.test(tecla)) return;
  }
  if (/^[0-9,]$/.test(tecla)) {
    if (novo) numero='0';
    novo=false;
    detalhe='';
    if (tecla===',') {
      if (!numero.includes('.') && !numero.includes('e')) numero+='.';
    } else if (numero.replace(/\D/g,'').length<14) {
      numero=numero.replace(/^(-?)0$/, '$1')+tecla;
    }
  } else if (Object.hasOwn(operacoes,tecla)) {
    // Como numa calculadora de mesa, as operações são feitas em sequência.
    if (operador && !novo) calcular();
    if (numero==='Erro') return;
    anterior=Number(numero);
    operador=tecla;
    novo=true;
  } else if (tecla==='=') {
    if (operador && !novo) calcular();
  } else if (tecla==='⌫') {
    if (novo && operador) { operador=''; anterior=null; }
    else if (novo || numero.includes('e')) reiniciar();
    else numero=numero.slice(0,-1).replace(/^-?$/, '0');
    novo=false;
    detalhe='';
  } else if (tecla==='±') {
    if (novo && operador) { numero='0'; novo=false; }
    numero=numero.startsWith('-') ? numero.slice(1) : '-'+numero;
    detalhe='';
  } else if (tecla==='%') {
    if (novo && operador) return;
    // Em 200 − 10%, os 10% são calculados sobre 200.
    const base = operador==='+' || operador==='−' ? anterior : 1;
    detalhe='';
    resultado(Number(numero)/100*base);
    novo=!operador;
  }
}

function acionar(tecla) {
  reagir(tecla);
  digitar(tecla);
  exibir();
}

buscar('#teclas').onclick = evento => {
  if (evento.target.matches('button')) acionar(evento.target.textContent);
};
const atalhos = {'Enter':'=', 'Escape':'AC', 'Delete':'AC', 'Backspace':'⌫',
  '*':'×', 'x':'×', '/':'÷', '-':'−', '.':','};
document.addEventListener('keydown', evento => {
  if (document.querySelector("main").hidden || (evento.key==="Enter" && evento.target.closest?.("nav"))) return;
  if (evento.key==="Enter" && evento.target.matches?.("header button, .gato")) return;
  if (painel.open || evento.ctrlKey || evento.metaKey || evento.altKey) return;
  const tecla=atalhos[evento.key] || evento.key;
  if (!/^[0-9,+%=×÷−]$/.test(tecla) && !['AC','⌫'].includes(tecla)) return;
  evento.preventDefault();
  acionar(tecla);
});

function mostrarHistorico() {
  const lista=buscar('#lista');
  lista.textContent=historico.length ? '' : 'Suas contas vão aparecer aqui.';
  buscar('#limpar').hidden=!historico.length;
  for (const item of historico) {
    const botao=document.createElement('button');
    botao.textContent=item.conta+' '+formatar(item.valor);
    botao.onclick=()=>{
      reiniciar(item.valor);
      novo=true;
      exibir();
      painel.close();
    };
    lista.append(botao);
  }
}
buscar('#abrir').onclick=()=>{ mostrarHistorico(); painel.showModal(); };
buscar('#fechar').onclick=()=>painel.close();
buscar('#limpar').onclick=()=>{ historico=[]; salvar(); mostrarHistorico(); };
window.addEventListener('resize',exibir);
