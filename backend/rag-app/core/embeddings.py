import utils 
from langchain_community.document_loaders import WebBaseLoader
from langchain_chroma import Chroma
from langchain_experimental.text_splitter import SemanticChunker
from langchain_text_splitters import RecursiveCharacterTextSplitter
import hashlib
import sys

def index(user: str, url: str):
    embeddings = utils.get_embeddings()
    collection_name = utils.generate_collection_name(user)

    print("Creating new collection...", file=sys.stderr)
    loader = WebBaseLoader(web_paths=(url,))
    docs = loader.load()

    basic_splitter = RecursiveCharacterTextSplitter(
                        chunk_size=1000,
                        chunk_overlap=100
                    )

    initial_splits = basic_splitter.split_documents(docs)

    text_splitter = SemanticChunker(
        embeddings=embeddings,
        breakpoint_threshold_type="percentile"
    )

    splits = text_splitter.split_documents(initial_splits)
    vectorstore = Chroma.from_documents(
        documents=splits,
        embedding=embeddings,
        ids=[hashlib.md5(doc.page_content.encode()).hexdigest() for doc in splits],
        collection_name=collection_name,
        persist_directory=utils.PERSIST_PATH,
    )
    print("Collection created", file=sys.stderr)

