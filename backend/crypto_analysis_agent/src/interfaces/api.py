from fastapi import APIRouter
from pydantic import BaseModel
from src.services.crypto_service import run_crypto_agent

router = APIRouter()

class Request(BaseModel):
    user_id: int
    question: str
    
@router.post('/ask')
def ask(req: Request):
    result = run_crypto_agent(req.user_id, req.question)
    return {'answer': result}