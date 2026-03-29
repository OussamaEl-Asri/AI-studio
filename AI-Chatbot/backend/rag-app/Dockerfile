FROM python:3.11-slim

WORKDIR /app

# System deps
RUN apt-get update && apt-get install -y \
    build-essential \
    git \
    curl \
    zstd \
    && rm -rf /var/lib/apt/lists/*

# Copy Python deps
COPY requirements.txt .

# Install Python deps AS ROOT
RUN pip install --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt


# Create non-root user AFTER installs

# Copy source
COPY . .

RUN mkdir -p /certs


EXPOSE 8443

CMD ["gunicorn", "main:app", "--bind", "0.0.0.0:8080", "--workers", "1", "--timeout", "120"]

