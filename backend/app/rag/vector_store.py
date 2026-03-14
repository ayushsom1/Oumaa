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
        print(f"[VECTOR SEARCH] Query: {query[:50]}... | Params: room_type={room_type}, threshold={params['match_threshold']}")
        result = supabase.rpc("search_knowledge", params).execute()
        print(f"[VECTOR SEARCH] Results: {len(result.data)} chunks found")
        if not result.data:
            # Debug: try without room_type filter
            debug_params = {
                "query_embedding": params["query_embedding"],
                "match_count": 3,
                "match_threshold": 0.0,
            }
            debug_result = supabase.rpc("search_knowledge", debug_params).execute()
            if debug_result.data:
                for d in debug_result.data:
                    print(f"  [DEBUG] similarity={d.get('similarity', 'N/A'):.4f} | content: {d['content'][:80]}...")
            else:
                print("  [DEBUG] Even with threshold=0.0 and no room filter, 0 results!")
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
