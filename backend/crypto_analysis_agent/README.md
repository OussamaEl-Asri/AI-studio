# 📈 Crypto Analysis Agent (v1)

> ⚠️ **Disclaimer: This project is built for learning purposes only. It is not financial advice. Never make real trading decisions based on this tool.**

A locally-running AI agent that analyzes cryptocurrency market data and provides technical insights to the user — without making price predictions. Built with Python, LangChain, and Ollama.

---

## 🧠 How It Works

The agent follows a simple pipeline:

```
User asks about a crypto
        ↓
Agent fetches 30 days of candlestick data from Binance
        ↓
Agent calculates technical indicators
        ↓
LLM interprets the indicators and gives the user insights
```

### Technical Indicators Calculated

| Indicator | What It Measures |
|---|---|
| **EMA** (7d / 30d) | Trend direction — uptrend or downtrend |
| **RSI** | Momentum strength — overbought, oversold, or neutral |
| **OBV** | Volume trustworthiness — is the trend backed by real trading activity? |
| **Standard Deviation** | Volatility — how wildly the price is swinging |
| **Bollinger Bands** | Price extremes — is the price outside its normal range? |

---

## 🗂️ Project Structure

```
├── Dockerfile                  # Python app container
├── docker-compose.yml          # Orchestrates Ollama + Python app
├── requirements.txt
├── agent.py                    # Main agent — LangChain + Ollama
├── models.py                   # Pydantic models (Candle, DataResult)
├── tools.py                    # Indicator calculations + Binance API call
├── prompt.py                   # LLM system prompt
├── ollama/
│   ├── Dockerfile              # Ollama container
│   └── entrypoint.sh           # Auto-pulls the model on startup
├── docs/
│   └── example/
│       └── indicator_analysis_llm_input_example.json
```

---

## 🚀 Getting Started

### Requirements

- [Docker](https://www.docker.com/) installed and running
- Internet connection (first run only — to pull the Kimi model)
- Ollama account for model authentication (required on first run)

### Run the project

```bash
git clone https://github.com/OussamaEl-Asri/crypto-analysis-agent.git
cd crypto-analysis-agent
docker compose up --build
```

On first run, Docker will:
1. Build the Ollama container
2. Pull the `kimi-k2.5:cloud` model automatically
3. Start the Python agent once Ollama is ready

> ⚠️ **First run note:** The Kimi model requires browser authentication via Ollama. On first pull, check the Ollama container logs for an authentication URL:
> ```bash
> docker compose logs ollama
> ```
> Open the URL in your browser, authenticate, then the model will finish downloading.

### Interact with the agent

Once running, the agent starts a conversation loop in the terminal:

```
You: analyze BTC
Agent: Based on the latest 30 days of Bitcoin data...

You: what about ETH with BTC pair?
Agent: Here is the analysis for ETH/BTC...

You: /exit
```

**Supported commands:**
- `/exit` — stop the agent

---

## 💬 Example Interaction

```
You: analyze SOL

Agent: Here is the current market analysis for SOL/USDT:

📊 Trend (EMA): The short-term average is above the long-term average,
suggesting bullish momentum over the past 7 days.

💪 Momentum (RSI): 58.4 — Neutral. No extreme buying or selling pressure detected.

📦 Volume (OBV): Recent trading activity is stronger than the 30-day average,
making the current trend more reliable.

⚡ Volatility (SD): Price movements are calmer than usual, suggesting a more
stable and predictable market right now.

🎯 Bollinger Bands: Price is within its normal range — no extreme signal detected.

Overall, SOL shows a mild uptrend backed by solid volume and low volatility.
However, always do your own research before making any trading decisions.
```

---

## ⚙️ Configuration

The agent uses `USDT` as the default pairable price. You can specify a different pair in your message:

```
You: analyze ETH with BTC pair
You: analyze BNB with ETH pair
```

The Ollama base URL is configurable via environment variable:

```env
OLLAMA_BASE_URL=http://localhost:11434
```

---

## 🔬 Technical Stack

| Component | Technology |
|---|---|
| LLM | Kimi K2.5 (via Ollama — runs locally) |
| Agent Framework | LangChain 1.x |
| Memory | LangGraph InMemorySaver |
| Market Data | Binance Public API |
| Data Validation | Pydantic v2 |
| Containerization | Docker + Docker Compose |

---

## 🚧 Known Limitations

- **Not backtested** — the accuracy of the indicators has not been formally validated against historical data yet
- **30 day window only** — the agent analyzes only the last 30 days of data
- **No real-time data** — uses daily candles, not live tick data
- **Terminal only** — no web or mobile interface yet

---

## 🔮 Future Improvements

- [ ] **Backtesting engine** — validate indicator accuracy against historical data and log results
- [ ] **Advanced indicators** — MACD, Fibonacci retracement, support/resistance levels
- [ ] **Web interface** — browser-based chat UI instead of terminal
- [ ] **Multi-timeframe analysis** — hourly and weekly candles in addition to daily
- [ ] **Persistent memory** — save conversation history across sessions
- [ ] **Alert system** — notify user when a strong signal is detected for a watched coin

---

## 📚 Learning Resources

This project was built as a learning exercise covering the following topics:

**Technical Analysis**
- [Investopedia — Moving Averages](https://www.investopedia.com/terms/m/movingaverage.asp)
- [Investopedia — RSI](https://www.investopedia.com/terms/r/rsi.asp)
- [Investopedia — On-Balance Volume (OBV)](https://www.investopedia.com/terms/o/onbalancevolume.asp)
- [Investopedia — Standard Deviation](https://www.investopedia.com/terms/s/standarddeviation.asp)
- [Investopedia — Bollinger Bands](https://www.investopedia.com/terms/b/bollingerbands.asp)

**LangChain & LangGraph**
- [LangChain Official Docs](https://docs.langchain.com/oss/python/langchain/overview)
- [LangGraph Official Docs](https://docs.langchain.com/oss/python/langgraph/overview)
- [LangChain Agents Guide](https://docs.langchain.com/oss/python/langchain/agents)
- [LangChain Tools Guide](https://docs.langchain.com/oss/python/langchain/tools)

**Pydantic**
- [Pydantic Official Docs](https://docs.pydantic.dev/latest/)
- [Pydantic — Getting Started](https://docs.pydantic.dev/latest/concepts/models/)

**Docker**
- [Docker Official Docs](https://docs.docker.com/get-started/)
- [Docker Compose Overview](https://docs.docker.com/compose/)

**Ollama**
- [Ollama Official Site](https://ollama.com)
- [Ollama GitHub](https://github.com/ollama/ollama)

**Binance API**
- [Binance API Documentation](https://developers.binance.com/docs/binance-spot-api-docs/rest-api)

---

## ⚠️ Important Notice

This project is **strictly for educational purposes**. The insights generated by this agent are based on simple technical indicators and should **never** be used as the sole basis for real financial decisions. Cryptocurrency markets are highly volatile and unpredictable. Always consult a qualified financial advisor before trading.

---

## 📄 License

MIT License — feel free to use, modify, and learn from this project.
