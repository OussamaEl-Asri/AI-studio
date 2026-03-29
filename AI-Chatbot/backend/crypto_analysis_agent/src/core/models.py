from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class Candle(BaseModel):
    timestamp: datetime
    closeTime: datetime
    openPrice: float
    highPrice: float
    lowPrice: float
    closePrice: float
    volume: float

class DataResult(BaseModel):
    status_code: int
    candles: Optional[list[Candle]] = None
    error_message: Optional[str] = None