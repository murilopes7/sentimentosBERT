// Substitua pela URL pública da sua API FastAPI, sem barra final.
const API_URL = 'https://SUA-API.onrender.com';
const texto = document.querySelector('#texto');
const contador = document.querySelector('#contador');
const botao = document.querySelector('#analisar');
const resultado = document.querySelector('#resultado');
texto.addEventListener('input', () => { contador.textContent = `${texto.value.length} / 3000 caracteres`; });
document.querySelectorAll('.exemplo').forEach(b => b.addEventListener('click', () => { texto.value=b.dataset.texto; texto.dispatchEvent(new Event('input')); texto.focus(); }));
botao.addEventListener('click', async () => {
  const valor = texto.value.trim();
  resultado.hidden = false; resultado.className='resultado';
  if (!valor) { resultado.textContent='Digite uma avaliação antes de analisar.'; return; }
  botao.disabled = true; botao.textContent='Analisando…'; resultado.textContent='Consultando o modelo…';
  try {
    const resposta = await fetch(`${API_URL}/prever`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({texto:valor}) });
    if (!resposta.ok) throw new Error(`A API respondeu com HTTP ${resposta.status}`);
    const dados = await resposta.json();
    const sentimento = String(dados.sentimento).toLowerCase();
    const nomes = {positivo:'Positivo', neutro:'Neutro', negativo:'Negativo'};
    resultado.className = `resultado ${['positivo','neutro','negativo'].includes(sentimento)?sentimento:''}`;
    resultado.replaceChildren();
    const titulo = document.createElement('strong'); titulo.textContent=nomes[sentimento]||sentimento;
    const detalhe = document.createElement('p'); detalhe.textContent=`Confiança da classificação: ${(Number(dados.confianca)*100).toFixed(1)}%`;
    const paleta = {1:'#EF4444', 2:'#F97316', 3:'#EAB308', 4:'#C084FC', 5:'#38BDF8'};
    const quantidade = Math.max(1, Math.min(5, Number(dados.estrelas) || 3));
    const estrelas = document.createElement('div');
    estrelas.className = 'estrelas';
    estrelas.setAttribute('aria-label', `${quantidade} de 5 estrelas`);
    estrelas.style.color = paleta[quantidade];
    for (let i=1; i<=5; i++) {
      const estrela = document.createElement('span');
      estrela.textContent = i <= quantidade ? '★' : '☆';
      estrelas.appendChild(estrela);
    }
    const nota = document.createElement('p');
    nota.className = 'nota-estrelas';
    nota.textContent = `${quantidade} de 5 estrelas • pontuação estimada: ${Number(dados.pontuacao_estimada).toFixed(2)}/5`;
    const aviso = document.createElement('small');
    aviso.className = 'aviso-estrelas';
    aviso.textContent = 'Estrelas estimadas a partir de 3 sentimentos; não são uma nota real prevista pelo modelo.';
    resultado.append(titulo,estrelas,nota,detalhe,aviso);
  } catch (erro) { resultado.textContent=`Não foi possível consultar a API. Verifique a URL, a disponibilidade do servidor e o CORS. Detalhes: ${erro.message}`; }
  finally { botao.disabled=false; botao.textContent='Analisar sentimento'; }
});
