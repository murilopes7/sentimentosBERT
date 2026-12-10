import { Client } from "https://esm.sh/@gradio/client";

const SPACE = "ogurinCAP/sentimento-ptBR";
const texto = document.querySelector("#texto");
const contador = document.querySelector("#contador");
const botao = document.querySelector("#analisar");
const resultado = document.querySelector("#resultado");
let client;
texto.addEventListener("input", () => contador.textContent = `${texto.value.length} / 3000 caracteres`);
document.querySelectorAll(".exemplo").forEach(b => b.addEventListener("click", () => {
  texto.value = b.dataset.texto; texto.dispatchEvent(new Event("input")); texto.focus();
}));
botao.addEventListener("click", async () => {
  const valor = texto.value.trim();
  resultado.hidden = false; resultado.className = "resultado";
  if (!valor) { resultado.textContent = "Digite uma avaliação antes de analisar."; return; }
  botao.disabled = true; botao.textContent = "Analisando…";
  resultado.textContent = "Consultando o BERTimbau no Hugging Face…";
  try {
    client ??= await Client.connect(SPACE);
    const resposta = await client.predict("/prever", [valor]);
    const dados = resposta.data[0];
    if (!dados || typeof dados !== "object") throw new Error("Formato de resposta inesperado");
    const sentimento = String(dados.sentimento || "").toLowerCase();
    const nomes = {positivo:"Positivo", neutro:"Neutro", negativo:"Negativo"};
    const paleta = {1:"#EF4444",2:"#F97316",3:"#EAB308",4:"#C084FC",5:"#38BDF8"};
    const quantidade = Math.max(1, Math.min(5, Number(dados.estrelas) || 3));
    resultado.className = `resultado ${["positivo","neutro","negativo"].includes(sentimento) ? sentimento : ""}`;
    resultado.replaceChildren();
    const titulo = document.createElement("strong"); titulo.textContent = nomes[sentimento] || sentimento;
    const estrelas = document.createElement("div"); estrelas.className = "estrelas";
    estrelas.setAttribute("aria-label", `${quantidade} de 5 estrelas`);
    estrelas.style.color = paleta[quantidade];
    for (let i=1; i<=5; i++) { const s=document.createElement("span"); s.textContent=i<=quantidade ? "★" : "☆"; estrelas.append(s); }
    const nota = document.createElement("p"); nota.className = "nota-estrelas";
    nota.textContent = `${quantidade} de 5 estrelas • pontuação estimada: ${Number(dados.pontuacao_estimada).toFixed(2)}/5`;
    const detalhe = document.createElement("p");
    detalhe.textContent = `Confiança da classificação: ${(Number(dados.confianca)*100).toFixed(1)}%`;
    const aviso = document.createElement("small"); aviso.className = "aviso-estrelas";
    aviso.textContent = "Estrelas estimadas a partir de três sentimentos; não são notas reais previstas pelo modelo.";
    resultado.append(titulo, estrelas, nota, detalhe, aviso);
  } catch (erro) {
    resultado.textContent = `Falha ao consultar o Space: ${erro.message}. Confira se o Space está ativo e se o endpoint /prever aparece em View API.`;
  } finally { botao.disabled=false; botao.textContent="Analisar sentimento"; }
});
