from app.core.supabase import supabase
from app.rag.embeddings import embed_text


class VectorStore:
    async def search(
        self, query: str, top_k: int = 5, room_type: str | None = None
    ) -> list[dict]:
        embedding = await embed_text(query)
        params: dict = {
            "query_embedding": embedding,
            "match_count": top_k,
            "match_threshold": 0.3,
        }
        if room_type:
            params["target_room_type"] = room_type
        result = supabase.rpc("search_knowledge", params).execute()
        return result.data

    async def add_chunk(self, content: str, document_id: str, chunk_index: int):
        embedding = await embed_text(content)
        supabase.table("knowledge_chunks").insert(
            {
                "document_id": document_id,
                "content": content,
                "embedding": embedding,
                "chunk_index": chunk_index,
            }
        ).execute()


vector_store = VectorStore()
