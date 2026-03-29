import os
import hashlib
from langchain_ollama import OllamaEmbeddings
from langchain_ollama import OllamaLLM
import chromadb



BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PERSIST_PATH = os.path.join(BASE_DIR, "data", "chroma_langchain_db")
OLLAMA_BASE_URL = os.getenv('OLLAMA_BASE_URL')

_embeddings = OllamaEmbeddings(
    model="nomic-embed-text",
    base_url=OLLAMA_BASE_URL
)

llm = OllamaLLM(model="kimi-k2.5:cloud", base_url=OLLAMA_BASE_URL)

def get_embeddings():
    return _embeddings

def generate_collection_name(user_id: str):
    collection_name = hashlib.md5(user_id.encode()).hexdigest()
    return f"user_{collection_name}"

def collection_exists(collection_name):
    return os.path.exists(os.path.join(PERSIST_PATH, collection_name))

def collection_ready(collection_name: str) -> bool:
    if not os.path.exists(PERSIST_PATH):
        return False

    client = chromadb.PersistentClient(path=PERSIST_PATH)

    existing = [c.name for c in client.list_collections()]
    if collection_name not in existing:
        return False

    collection = client.get_collection(collection_name)
    return collection.count() > 0