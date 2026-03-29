FROM ollama/ollama:latest

ENV OLLAMA_HOST=0.0.0.0

COPY ./entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

EXPOSE 11434

ENTRYPOINT ["/entrypoint.sh"]
