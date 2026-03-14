from openai import AsyncOpenAI
from app.core.config import settings

_client = AsyncOpenAI(
    api_key=settings.OPENROUTER_API_KEY,
    base_url=settings.OPENROUTER_BASE_URL,
)


async def embed_text(text: str) -> list[float]:
    try:
        response = await _client.embeddings.create(
            model=settings.EMBEDDING_MODEL,
            input=text,
        )
        embedding = response.data[0].embedding
        print(f"[EMBEDDING] Success: {len(embedding)} dimensions, model={settings.EMBEDDING_MODEL}")
        return embedding
    except Exception as e:
        print(f"[EMBEDDING] ERROR: {e}")
        return [0.0] * 1536  # Return zero vector on failure
