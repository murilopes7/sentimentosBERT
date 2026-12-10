import os
from contextlib import asynccontextmanager
from functools import lru_cache
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from transformers import pipeline

MODEL_ID = os.getenv('MODEL_ID', 'ogurinCAP/bertimbau-sentimento-b2w')

@lru_cache(maxsize=1)
def get_classifier():
    return pipeline('text-classification', model=MODEL_ID, tokenizer=MODEL_ID, device=-1)

@asynccontextmanager
async def lifespan(app: FastAPI):
    get_classifier()
    yield

app = FastAPI(title='API Sentimento PT-BR', version='1.0.0', lifespan=lifespan)
origins = [s.strip() for s in os.getenv('CORS_ORIGINS', '*').split(',') if s.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=['GET','POST'], allow_headers=['*'])

class Entrada(BaseModel):
    texto: str = Field(min_length=1, max_length=3000)

# Confirme o mapeamento no treinamento ANTES de publicar.
LABELS = {'LABEL_0':'negativo', 'LABEL_1':'neutro', 'LABEL_2':'positivo'}

@app.get('/health')
def health():
    return {'status':'ok', 'modelo': MODEL_ID}

@app.post('/prever')
def prever(entrada: Entrada):
    if not entrada.texto.strip():
        raise HTTPException(status_code=422, detail='Informe uma avaliação.')
    predictions = get_classifier()(entrada.texto, truncation=True, max_length=256, top_k=None)
    scores = {LABELS.get(p['label'], p['label']): float(p['score']) for p in predictions}
    if not all(k in scores for k in ('negativo', 'neutro', 'positivo')):
        raise HTTPException(status_code=500, detail='Mapeamento das classes não configurado.')
    sentimento = max(scores, key=scores.get)
    # Escala visual derivada das três classes, não uma predição de rating treinada.
    pontuacao = max(1.0, min(5.0, 3 + 2 * (scores['positivo'] - scores['negativo'])))
    estrelas = max(1, min(5, int(pontuacao + 0.5)))
    return {
        'sentimento': sentimento,
        'confianca': round(scores[sentimento], 4),
        'probabilidades': {k: round(v, 4) for k, v in scores.items()},
        'pontuacao_estimada': round(pontuacao, 2),
        'estrelas': estrelas,
    }
