from langchain.tools import tool
from src.core.tools import get_data, calculate_indicators
from src.core.models import DataResult, Candle

from langchain_ollama import ChatOllama
from langgraph.checkpoint.memory import InMemorySaver
from langchain.agents import create_agent

from src.core.prompt import SYSTEM_PROMPT
import os


OLLAMA_BASE_URL = os.getenv('OLLAMA_BASE_URL')

@tool
def get_crypto_data(crypto_symbol: str, pairable_price: str="USDT") -> dict :
    """
     Fetches the last 30 days of daily candlestick data for a cryptocurrency from Binance.
    
    Call this tool FIRST whenever the user asks to analyze, evaluate, or get insights
    about any cryptocurrency. The result of this tool must be passed to
    calculate_indicators before generating any insight.

    crypto_symbol: the ticker symbol of the cryptocurrency (e.g. BTC, ETH, SOL)
    pairable_price: the quote currency to pair with (default: USDT).
                    Only change this if the user explicitly requests a different pair.

    returns: 30 days of OHLCV candle data, or an error message if the symbol is invalid.
    """

    data = get_data(crypto_symbol, pairable_price)
    if data.status_code != 200:
        return {
            "status_code": data.status_code,
            "error_message": data.error_message
        }

    return {
        "status_code": 200,
        "candles": [c.model_dump(mode='json') for c in data.candles]
    }


@tool
def calculate_indicators_and_summurize(candles_history: list[dict], crypto_symbol: str) -> dict:
    """
        Calculates technical indicators from candlestick data to generate crypto market insights.

        Call this tool SECOND, immediately after get_crypto_data returns successfully.
        ONLY call this tool if get_crypto_data returned status_code 200.
        Based on the result of this tool, generate a clear and honest insight for the user —
        provide analysis and observations, but NEVER make price predictions or guarantee outcomes.

        candles_history: list of daily candle dicts returned by get_crypto_data.
        crypto_symbol: the ticker symbol of the cryptocurrency (e.g. BTC, ETH, SOL).

        returns: calculated indicators (EMA, RSI, OBV, SD, BollingerBands) each with
                a signal and interpretation to help generate meaningful user insights.
    """
    candles =  [Candle(**c) for c in candles_history]

    return calculate_indicators(candles, crypto_symbol)


model = ChatOllama(
                    model='kimi-k2.5:cloud',
                    validate_model_on_init= True,
                    temperature=0.5,
                    base_url=OLLAMA_BASE_URL
                   )

agent = create_agent(
                        model = model,
                        tools = [get_crypto_data, calculate_indicators_and_summurize],
                        system_prompt = SYSTEM_PROMPT,
                        checkpointer = InMemorySaver(),
                        
                    )

