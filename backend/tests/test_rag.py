"""Tests for app.rag — embeddings, vector_store, rag_service."""

from unittest.mock import AsyncMock, MagicMock, patch
from tests.conftest import SAMPLE_USER, make_supabase_response


class TestEmbedText:
    """Test rag.embeddings.embed_text()."""

    async def test_returns_embedding_vector(self, mock_embeddings):
        from app.rag.embeddings import embed_text

        result = await embed_text("Hello world")
        assert isinstance(result, list)
        assert len(result) == 1536

    async def test_calls_embeddings_api(self, mock_embeddings):
        from app.rag.embeddings import embed_text

        await embed_text("test query")
        mock_embeddings.embeddings.create.assert_called_once()


class TestVectorStoreSearch:
    """Test VectorStore.search()."""

    async def test_search_returns_results(self, mock_embeddings):
        chunks = [
            {
                "id": "chunk-1",
                "content": "Test content",
                "document_id": "doc-1",
                "similarity": 0.9,
            }
        ]
        with patch("app.rag.vector_store.supabase") as sb:
            chain = MagicMock()
            chain.execute.return_value = make_supabase_response(data=chunks)
            sb.rpc.return_value = chain
            from app.rag.vector_store import VectorStore

            result = await VectorStore().search("test query")
            assert len(result) == 1
            assert result[0]["content"] == "Test content"

    async def test_search_returns_empty(self, mock_embeddings):
        with patch("app.rag.vector_store.supabase") as sb:
            chain = MagicMock()
            chain.execute.return_value = make_supabase_response(data=[])
            sb.rpc.return_value = chain
            from app.rag.vector_store import VectorStore

            result = await VectorStore().search("obscure query")
            assert result == []

    async def test_search_with_room_type(self, mock_embeddings):
        with patch("app.rag.vector_store.supabase") as sb:
            chain = MagicMock()
            chain.execute.return_value = make_supabase_response(data=[])
            sb.rpc.return_value = chain
            from app.rag.vector_store import VectorStore

            await VectorStore().search("query", room_type="me")
            sb.rpc.assert_called_once()
            call_args = sb.rpc.call_args
            assert call_args[0][0] == "search_knowledge"
            assert "target_room_type" in call_args[0][1]


class TestVectorStoreAddChunk:
    """Test VectorStore.add_chunk()."""

    async def test_add_chunk_inserts_with_embedding(self, mock_embeddings):
        with patch("app.rag.vector_store.supabase") as sb:
            chain = MagicMock()
            chain.execute.return_value = make_supabase_response(data=[])
            chain.insert.return_value = chain
            sb.table.return_value = chain
            from app.rag.vector_store import VectorStore

            await VectorStore().add_chunk("Knowledge text", "doc-123", 0)
            sb.table.assert_called_with("knowledge_chunks")
            insert_data = chain.insert.call_args[0][0]
            assert insert_data["content"] == "Knowledge text"
            assert insert_data["document_id"] == "doc-123"
            assert len(insert_data["embedding"]) == 1536


class TestRagServiceHelpers:
    """Test rag_service helper functions."""

    def test_get_room_type_from_cache(self):
        from app.core import cache
        from app.rag.rag_service import _get_room_type

        cache.set("room_type:room-cached", "us", ttl=600)
        result = _get_room_type("room-cached")
        assert result == "us"

    def test_get_room_type_from_supabase(self):
        with patch("app.rag.rag_service.supabase") as sb:
            chain = MagicMock()
            chain.execute.return_value = make_supabase_response(data={"type": "me"})
            chain.select.return_value = chain
            chain.eq.return_value = chain
            chain.single.return_value = chain
            sb.table.return_value = chain
            from app.rag.rag_service import _get_room_type

            result = _get_room_type("room-new-123")
            assert result == "me"

    def test_get_system_prompt_default(self):
        with patch("app.rag.rag_service.supabase") as sb:
            chain = MagicMock()
            chain.execute.return_value = make_supabase_response(data=[])
            chain.select.return_value = chain
            chain.eq.return_value = chain
            chain.is_.return_value = chain
            chain.limit.return_value = chain
            sb.table.return_value = chain
            from app.rag.rag_service import _get_system_prompt, DEFAULT_PROMPT

            result = _get_system_prompt("room-1", room_type="me")
            assert result == DEFAULT_PROMPT

    def test_get_system_prompt_custom(self):
        with patch("app.rag.rag_service.supabase") as sb:
            chain = MagicMock()
            chain.execute.return_value = make_supabase_response(
                data=[{"prompt_text": "Custom prompt for me room."}]
            )
            chain.select.return_value = chain
            chain.eq.return_value = chain
            chain.limit.return_value = chain
            sb.table.return_value = chain
            from app.rag.rag_service import _get_system_prompt

            result = _get_system_prompt("room-1", room_type="me")
            assert "Custom prompt" in result


class TestRagServiceGenerateResponse:
    """Test rag_service.generate_response() — patches all external deps."""

    async def test_returns_response_dict(
        self, mock_openrouter, mock_embeddings, mock_redis
    ):
        mock_redis.get.return_value = None  # No session

        from app.rag.rag_service import generate_response, DEFAULT_PROMPT
        from app.core import cache

        # Pre-cache to avoid supabase calls for room type and prompt
        cache.set("room_type:room-test-gen", "me", ttl=600)
        cache.set("sys_prompt:me", DEFAULT_PROMPT, ttl=600)

        with (
            patch("app.rag.vector_store.supabase") as sb2,
            patch("app.rag.rag_service.supabase") as sb,
        ):
            rpc_chain = MagicMock()
            rpc_chain.execute.return_value = make_supabase_response(data=[])
            sb2.rpc.return_value = rpc_chain

            insert_chain = MagicMock()
            insert_chain.execute.return_value = make_supabase_response(data=[])
            insert_chain.insert.return_value = insert_chain
            sb.table.return_value = insert_chain

            result = await generate_response("room-test-gen", "user-1", "What is AI?")

            assert "response" in result
            assert "model" in result
            assert "tokens_used" in result
            assert "response_time_ms" in result
            assert result["response"] == "This is a test AI response."
