from src.core.agent import agent

def run_crypto_agent(user_id: int, question: str) -> str:
    config = {"configurable": {"thread_id": str(user_id)}}

    response = agent.invoke(
        {"messages": [{"role": "user", "content": question}]},
        config=config
    )

    answer =  response["messages"][-1].content
    
    print('answer: ', answer)

    return answer