from src.core.agent import agent

if __name__ == "__main__":
    config = {"configurable": {"thread_id": "1"}}
    
    print("Crypto Analysis Agent 🤖")
    print("Ask me about any cryptocurrency. Type /exit to quit.\n")
    
    try:
        while True:
            user_input = input()
            if not user_input.strip():
                continue
            if "/exit" in user_input.lower() in user_input.lower():
                break
            response = agent.invoke(
                {"messages": [{"role": "user", "content": user_input}]},
                config=config
            )
        
            final_answer = response["messages"][-1].content
            print(f"\nAgent: {final_answer}\n")
    except KeyboardInterrupt:
        print("Exit!")
    
