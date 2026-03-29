import utils
from langchain_chroma import Chroma

def get_retriever(collection_name):
    embeddings = utils.get_embeddings()
    vectorstore = Chroma(
        collection_name=collection_name,
        embedding_function=embeddings,
        persist_directory=utils.PERSIST_PATH,
    )
    return vectorstore.as_retriever(
        search_type="mmr", 
        search_kwargs={
            "k": 6,
            "fetch_k": 20,
            "lambda_mult": 0.5
        }
    )

def retrive(_input, user):
    collection_name = utils.generate_collection_name(user)
    _retriver = get_retriever(collection_name)
    docs = _retriver.invoke(_input)
    return "\n\n".join(cont.page_content for cont in docs)