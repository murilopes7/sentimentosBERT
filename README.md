# Sentimento PT-BR — GCC265

Classificador de avaliações de produtos em português com BERTimbau ajustado em avaliações B2W.

Site: https://murilopes7.github.io/sentimentosBERT

## Organização
- `api/`: API FastAPI (`POST /prever`, `GET /health`).
- `docs/`: página estática HTML/CSS/JS para GitHub Pages.
- `treinamento/`: coloque aqui seu `treinar.py` original e um script/instruções para obter o dataset público.

## Resultados do experimento inicial
600 avaliações balanceadas (200 por classe), 480 treino / 60 validação / 60 teste, 2 épocas.
Teste: accuracy 0.70; precisão macro 0.7347; recall macro 0.70; F1 macro 0.6530.
Essas métricas foram informadas a partir da execução do treinamento; não foram reproduzidas por este pacote.

## Antes de publicar
1. Confira o mapeamento `polarity` -> rótulos no `treinar.py` e ajuste `LABELS` em `api/main.py`. Se o checkpoint já contiver `id2label` correto, prefira usá-lo.
2. Publique a pasta `/content/modelo_ajustado/modelo` no Hugging Face Hub e confira o nome do repositório em `MODEL_ID`.
3. Envie o projeto a um repositório público GitHub.
4. Publique a API em serviço Python com comando `uvicorn main:app --host 0.0.0.0 --port $PORT`, diretório raiz `api`, instalação `pip install -r requirements.txt`. Escolha um serviço com memória suficiente para BERTimbau e suporte à execução contínua; o plano gratuito pode não ser suficiente.
5. Atualize `API_URL` em `docs/app.js` com a URL HTTPS da API.
6. Em GitHub Settings > Pages, publique a branch principal a partir da pasta `/docs`.
7. Teste a URL pública do site em outro navegador/dispositivo e confira as respostas.

## Executar localmente
```bash
cd api
pip install -r requirements.txt
uvicorn main:app --reload
```
Abra `http://localhost:8000/docs` para testar a API. Para testar o site localmente, rode `python -m http.server 5500 -d docs` na raiz do projeto.

## Exemplo de requisição
```bash
curl -X POST http://localhost:8000/prever -H 'Content-Type: application/json' -d '{"texto":"Produto excelente!"}'
```

## Estrelas e cores
O site exibe de 1 a 5 estrelas com cores: 1 vermelho, 2 laranja, 3 amarelo, 4 lilás e 5 azul-claro. A API devolve as probabilidades das três classes e calcula `pontuacao_estimada = 3 + 2 * (P(positivo) - P(negativo))`, limitada ao intervalo [1,5], arredondada para estrelas inteiras. **É uma representação visual derivada do classificador de três classes, não um modelo treinado para prever notas.** Confirme `LABELS` antes de publicar.

## Limitações
A API devolve 3 classes (negativo/neutro/positivo); o mínimo binário do planejamento precisa ser demonstrado explicitamente ou adaptado. A confiança do classificador não é uma probabilidade calibrada. Os dados de teste são pequenos. Não envie o dataset integral ao GitHub sem verificar a licença e condições de uso.
