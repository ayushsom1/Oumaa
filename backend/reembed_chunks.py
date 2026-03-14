"""Re-embed all knowledge chunks using the current embedding model/provider."""
import asyncio
import os
import sys

# Add backend to path
sys.path.insert(0, os.path.dirname(__file__))

from app.core.supabase import supabase
from app.rag.embeddings import embed_text


async def reembed_all():
    # Fetch all chunks
    result = supabase.table("knowledge_chunks").select("id, content").order("id").execute()
    chunks = result.data
    total = len(chunks)
    print(f"Found {total} chunks to re-embed")

    success = 0
    failed = 0

    for i, chunk in enumerate(chunks):
        try:
            embedding = await embed_text(chunk["content"])
            if embedding == [0.0] * 1536:
                print(f"  [{i+1}/{total}] SKIP (zero vector) - chunk {chunk['id']}")
                failed += 1
                continue

            supabase.table("knowledge_chunks").update(
                {"embedding": embedding}
            ).eq("id", chunk["id"]).execute()

            success += 1
            if (i + 1) % 10 == 0:
                print(f"  [{i+1}/{total}] Progress: {success} success, {failed} failed")
        except Exception as e:
            print(f"  [{i+1}/{total}] ERROR on chunk {chunk['id']}: {e}")
            failed += 1
            # Small delay on error to avoid rate limits
            await asyncio.sleep(2)

        # Small delay between requests to avoid rate limits
        await asyncio.sleep(0.3)

    print(f"\nDone! {success}/{total} chunks re-embedded, {failed} failed")


if __name__ == "__main__":
    asyncio.run(reembed_all())
