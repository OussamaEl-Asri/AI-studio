import requests
from datetime import timezone, datetime
from math import fabs
from src.core.models import Candle, DataResult


def get_data(symbol: str, pairable_price: str = "USDT") -> DataResult:
    crypto = symbol.strip() + pairable_price.strip()
    url = f'https://api3.binance.com/api/v3/klines?symbol={crypto}&interval=1d&limit=31'

    response = requests.get(url)
    data = response.json()


    if (response.status_code != 200):
        return DataResult(
            status_code=response.status_code,
            error_message=data.get('msg')
        )

    elif len(data) < 30:
        return DataResult(
            status_code=400,
            error_message=f"Insufficient data for {crypto}. Try USDT as your pair."
        )

    else:
        return DataResult(status_code=200, candles = [Candle(
            timestamp = datetime.fromtimestamp(k[0] // 1000, tz=timezone.utc),
            closeTime = datetime.fromtimestamp(k[6] // 1000, tz=timezone.utc),
            openPrice = float(k[1]),
            highPrice = float(k[2]),
            lowPrice = float(k[3]),
            closePrice = float(k[4]),
            volume = float(k[5])
        ) for k in data[:-1]])

def calculate_EMA(data: list[Candle]):
    short_K = 2 / (7 + 1)
    short_EMA = sum(k.closePrice for k in data[:7]) / 7
    for k in data[7:]:
        short_EMA = (k.closePrice * short_K) + (short_EMA * (1 - short_K))

    long_EMA = sum(k.closePrice for k in data) / len(data)

    if short_EMA > long_EMA:
        signal = "uptrend"
        interpretation = "short term average is above long term average, suggesting bullish momentum"
    else:
        signal = "downtrend"
        interpretation = "short term average is below long term average, suggesting bearish pressure"

    return {
        'shortEMA': {'value': round(short_EMA, 2), 'window': '7d'}, 
        'longEMA': {'value': round(long_EMA, 2), 'window': '30d'}, 
        'signal': signal, 
        'interpretation': interpretation
    }

def calculate_RSI(data: list[Candle]):
    up_moves = []
    down_moves = []

    for i in range(len(data) - 1):
        current_price = data[i + 1].closePrice
        previous_price = data[i].closePrice
        change = ((current_price - previous_price) / previous_price) * 100
        if (change >=0 ):
            up_moves.append(change)
        else:
            down_moves.append(fabs(change))

    avg_up = sum(up_moves) / len(up_moves) if up_moves else 0
    avg_down = sum(down_moves) / len(down_moves) if down_moves else 0

    if avg_down == 0:
        RSI = 100 
    elif avg_up == 0:
        RSI = 0 
    else:
        RS = avg_up / avg_down
        RSI = 100 - (100 / (1 + RS))

    if (RSI > 70):
        signal = 'overbought'
        interpretation = 'the coin has been going up too fast, a reversal/drop might be coming'
    elif (RSI < 30):
        signal = 'oversold'
        interpretation = 'the coin has been dropping too fast, a bounce/recovery might be coming'
    else:
        signal = 'neutral'
        interpretation = 'no extreme signal'

    return {
        'value': round(RSI, 2),
        'signal': signal,
        'interpretation': interpretation
        }

def calculate_OBV(data: list[Candle]):
    volume_mul_change = []
    for i in range(len(data) - 1):
        current = data[i + 1].closePrice
        previous = data[i].closePrice
        volume = data[i + 1].volume

        change = ((current - previous) / previous) * 100;
        volume_mul_change.append(change * volume)

    short_OBV = sum(volume_mul_change[-7:]) / 7
    long_OBV = sum(volume_mul_change) / len(volume_mul_change)

    if (short_OBV >= long_OBV):
        signal = "volume_increasing"
        interpretation = "recent price movement is backed by strong trading activity, making the current trend more reliable"
    else:
        signal = 'volume_decreasing'
        interpretation = "recent price movement lacks strong trading activity, the current trend may be weak or misleading"

    return {
        'shortOBV': {'value': round(short_OBV, 2), 'window': '7d'},
        'longOBV': {'value': round(long_OBV, 2), 'window': '30d'},
        'signal': signal,
        'interpretation': interpretation
    }

def calculate_SD(data: list[Candle]):
    days7 = [k.closePrice for k in data[-7:]] #-7 to get the last ones
    days30 = [k.closePrice for k in data]

    short_avg = sum(days7) / len(days7)
    long_avg = sum(days30) / len(days30)

    short_SD = (sum([(i - short_avg) ** 2 for i in days7]) / len(days7)) ** 0.5
    long_SD = (sum([(i - long_avg) ** 2 for i in days30]) / len(days30) ) ** 0.5

    if short_SD > long_SD:
        signal = "high_volatility"
        interpretation = "price is swinging more wildly than usual, the market is unstable and riskier to trade right now"
    else:
        signal = "low_volatility"
        interpretation = "price movements are calmer than usual, the market is more stable and predictable"

    return {
        'shortSD': {'value': round(short_SD, 2), 'window': '7d'},
        'longSD': {'value': round(long_SD, 2), 'window': '30d'},
        'signal': signal,
        'interpretation': interpretation
    }

def calculate_BollingerBands(short_EMA: float, short_SD: float, current_price: float):
    upper_band = short_EMA + (2 * short_SD)
    lower_band = short_EMA - (2 * short_SD)
    middle = short_EMA

    if current_price >= upper_band:
        signal = "above_upper_band"
        interpretation = "price is unusually high compared to recent behavior, the market may be overheated and a pullback could be approaching"
    elif current_price <= lower_band:
        signal = "below_lower_band"
        interpretation = "price is unusually low compared to recent behavior, the market may be oversold and a recovery could be approaching"
    else:
        signal = "within_bands"
        interpretation = "price is moving within its normal range, no extreme signal detected"

    return {
        'upperBand': round(upper_band, 2),
        'middleBand': round(middle, 2),
        'lowerBand': round(lower_band, 2),
        'signal': signal,
        'interpretation': interpretation
    }

def calculate_indicators(data: list[Candle], symbol: str):
    EMA = calculate_EMA(data)
    RSI = calculate_RSI(data)
    OBV = calculate_OBV(data)
    SD = calculate_SD(data)

    current_price = data[-1].closePrice
    short_EMA = EMA['shortEMA']['value']
    short_SD = SD['shortSD']['value']

    BollingerBands = calculate_BollingerBands(short_EMA, short_SD, current_price)

    return {
        'symbol': symbol,
        'timestamp': data[-1].timestamp.strftime("%Y-%m-%d %H:%M:%S"),
        'currentPrice': round(current_price, 2),
        'EMA': EMA,
        'RSI': RSI,
        'OBV': OBV,
        'SD': SD,
        'BollingerBands': BollingerBands
    }
