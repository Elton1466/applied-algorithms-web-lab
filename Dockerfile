FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    NLTK_DATA=/usr/local/share/nltk_data

WORKDIR /app

COPY pyproject.toml requirements.txt ./
COPY src ./src
COPY examples ./examples

RUN pip install --no-cache-dir -e . && \
    python -m nltk.downloader -d /usr/local/share/nltk_data stopwords

RUN useradd --create-home --shell /bin/bash appuser && chown -R appuser:appuser /app
USER appuser

ENTRYPOINT ["plagiarism-detector"]
CMD ["--demo"]
