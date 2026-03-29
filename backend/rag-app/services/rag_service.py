from core import embeddings, llm, retriever

import sys

def index(userID: str, url: str):
    satusCode = '201 Created' if embeddings.index(userID, url) else "500 Internal Server Error"
    
    return {'status': satusCode}

def generate_answer(userID: str, question: str):
    context = retriever.retrive(question, userID)
    print("Context retrived", file=sys.stderr)

    answer = llm.generate(question, context).strip()
    print(f"LLM generated the answer", file=sys.stderr)
    
    if answer.startswith("Answer:"):
        answer = answer.replace("Answer:", "", 1).strip()

    return answer