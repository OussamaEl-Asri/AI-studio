#!/bin/sh

export OLLAMA_HOST=0.0.0.0
mkdir -p /root/.ollama

# Start Ollama server in background
ollama serve &

# Wait until server is ready
echo "Waiting for Ollama to start..."
until curl -s http://localhost:11434/api/tags >/dev/null; do
  sleep 1
done
echo "Ollama is ready!"

# Pull the model if not already present
if ! ollama list | grep -q "kimi-k2.5:cloud"; then
  echo "Pulling kimi-k2.5:cloud model..."
  ollama pull kimi-k2.5:cloud
  echo "Model pulled successfully!"
else
  echo "Model already present, skipping pull."
fi

# Keep container alive
wait
