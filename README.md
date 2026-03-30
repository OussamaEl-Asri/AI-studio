# AI Studio

> A unified AI platform showcasing full-stack and AI engineering skills, combining two independent backend projects under a single React frontend.

**Author:** Oussama El-Asri

---

## Table of Contents

- [AI Studio](#ai-studio)
  - [Table of Contents](#table-of-contents)
  - [Overview](#overview)
  - [Features](#features)
    - [RAG App](#rag-app)
    - [Crypto Analysis Agent](#crypto-analysis-agent)
  - [Architecture](#architecture)
  - [Project Structure](#project-structure)
  - [Tech Stack](#tech-stack)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
    - [Running the Project](#running-the-project)
  - [Usage](#usage)
    - [RAG App](#rag-app-1)
    - [Crypto Analysis Agent](#crypto-analysis-agent-1)
  - [Related Projects](#related-projects)
  - [License](#license)

---

## Overview

**AI Studio** is a personal showcase project that integrates two previously independent AI backend services into a single, unified React frontend. The goal is to demonstrate skills in AI engineering, backend development, containerization, and frontend integration.

The platform exposes two AI-powered features:
- A **RAG (Retrieval-Augmented Generation)** assistant that scrapes any URL provided by the user, embeds its content, and answers questions based on it.
- A **Crypto Analysis Agent** that takes natural language prompts, fetches 30-day market candle data, computes technical indicators, and delivers an AI-generated market analysis.

All services run locally via Docker Compose, with a shared **Ollama** container serving as the LLM runtime for both backends.

---

## Features

### RAG App
- Dynamic URL ingestion — the user provides any webpage URL at runtime
- Web scraping and content chunking
- Vector embedding using `nomic-embed-text`
- Semantic retrieval with LangChain
- Contextual Q&A powered by `kimi-k2.5:cloud`

### Crypto Analysis Agent
- Natural language interface (e.g. *"Analyze the BTC market"*, *"Analyze ETH/USDT"*)
- Fetches 30-day OHLCV candle data for any trading pair
- Computes technical indicators: EMA, RSI, and more
- AI-generated market analysis powered by `kimi-k2.5:cloud`

---

## Architecture

```
┌─────────────────────────────────────────────┐
│              React Frontend                  │
│         (Vite + TypeScript)                  │
│                                             │
│   ┌─────────────┐     ┌──────────────────┐  │
│   │   RAG Page  │     │  Crypto Page     │  │
│   └──────┬──────┘     └────────┬─────────┘  │
└──────────┼──────────────────── ┼────────────┘
           │                     │
           ▼                     ▼
┌──────────────────┐   ┌──────────────────────┐
│   rag-app        │   │  crypto-agent         │
│ Flask + Gunicorn │   │  FastAPI + Uvicorn    │
│ LangChain        │   │  LangChain            │
└────────┬─────────┘   └──────────┬────────────┘
         │                        │
         └───────────┬────────────┘
                     ▼
           ┌──────────────────┐
           │     Ollama       │
           │  kimi-k2.5:cloud │
           │ nomic-embed-text │
           └──────────────────┘
```

All services are orchestrated with **Docker Compose** and communicate over an internal Docker network.

---

## Project Structure

```
.
├── backend
│   ├── crypto_analysis_agent       # Crypto agent service (FastAPI + LangChain)
│   │   ├── Dockerfile
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   └── src
│   │       ├── core                # Agent logic, models, prompts, tools
│   │       ├── interfaces          # API and CLI interfaces
│   │       └── services            # agent orchestration service
│   ├── rag-app                     # RAG service (Flask + LangChain)
│   │   ├── Dockerfile
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   ├── api                     # Flask routes
│   │   ├── core                    # Embeddings, LLM, retriever
│   │   └── services                # RAG orchestration service
│   ├── ollama                      # Ollama container (LLM runtime)
│   │   ├── Dockerfile
│   │   └── entrypoint.sh
│   └── docker-compose.yml
└── frontend                        # React + Vite + TypeScript
    └── src
        ├── App.tsx
        ├── component
        └── main.tsx
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, TypeScript |
| RAG Backend | Python, Flask, Gunicorn, LangChain |
| Crypto Backend | Python, FastAPI, Uvicorn, LangChain |
| LLM Runtime | Ollama |
| LLM Model | `kimi-k2.5:cloud` |
| Embedding Model | `nomic-embed-text` |
| Containerization | Docker, Docker Compose |

---

## Getting Started

### Prerequisites

Make sure you have the following installed on your machine:

- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)
- [Node.js](https://nodejs.org/) (v18+) and npm — for running the frontend locally
- Git

### Installation

1. **Clone the repository:**

```bash
git clone https://github.com/OussamaEl-Asri/AI-studio.git
cd ai-studio
```

2. **Install frontend dependencies:**

```bash
cd frontend
npm install
```

### Running the Project

1. **Start all backend services** (rag-app, crypto-agent, ollama) using Docker Compose:

```bash
cd backend
docker-compose up --build
```

This will:
- Build and start the `rag-app` container (Flask, port `8080`)
- Build and start the `crypto-agent` container (FastAPI, port `8000`)
- Build and start the `ollama` container (port `11434`) and pull the required models (`kimi-k2.5:cloud`, `nomic-embed-text`)

2. **Verify Ollama models:**

Once the containers are running, enter the Ollama container:

```bash
docker exec -it ollama bash
```

Check if the required models are already available:

```bash
ollama list
```

If the models (`kimi-k2.5:cloud`, `nomic-embed-text`) are **not listed**, you need to authenticate first:

```bash
ollama signin
```

This will output a URL — open it in your browser to complete authentication. Once authenticated, pull the models:

```bash
ollama pull kimi-k2.5:cloud
ollama pull nomic-embed-text
```

Then exit the container:

```bash
exit
```

2. **Start the frontend** in a separate terminal:

```bash
cd frontend
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

---

## Usage

### RAG App

1. Navigate to the **RAG** section in the UI.
2. In the chat input, type `/` — an **index** command will pop up. Click on it and enter any publicly accessible URL to start the embedding process.
3. Once embedding is successful, the assistant will confirm and you can start asking questions related to that page's content.

The RAG app operates in two modes:

- **Context-Grounded Mode** — when relevant content is retrieved from the embedded URL, the assistant answers based on that context. The user is informed that the answer is grounded in the provided source.
- **General Knowledge Mode** — when there isn't enough retrieved context, the assistant falls back to its pre-trained knowledge and informs the user accordingly.

**Example:**
```
/index https://en.wikipedia.org/wiki/Artificial_intelligence
→ Embedding successful!

Question: What are the main subfields of AI?
→ [Context-Grounded Mode] Based on the provided source, the main subfields of AI are ...

Question: Who invented the telephone?
→ [General Knowledge Mode] No relevant context found. Based on general knowledge ...
```

### Crypto Analysis Agent

1. Navigate to the **Crypto** section in the UI.
2. Type a natural language prompt describing the analysis you want.
3. The agent will fetch 30 days of market data, compute technical indicators, and return an AI-generated analysis.

**Example prompts:**
```
Analyze the BTC market
Analyze ETH market and pair it with USDT
What is the current trend for SOL?
```

---

## Related Projects

- **[ft_transcendence](https://github.com/OussamaEl-Asri/ft_transcendence.git)** — Team project (3 members) in which the RAG backend of this platform was originally developed as my individual contribution.
- **[crypto-analysis-agent](https://github.com/OussamaEl-Asri/crypto-analysis-agent.git)** — The original standalone crypto analysis agent (terminal-only), which this project extends with a FastAPI interface and full frontend integration.

---

## License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2025 OussamaEl-Asri

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```