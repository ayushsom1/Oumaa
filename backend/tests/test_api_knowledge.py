"""Tests for app.api.knowledge — Knowledge base upload, list, delete."""

from unittest.mock import MagicMock, patch, AsyncMock
from tests.conftest import (
    SAMPLE_ADMIN,
    configure_supabase_chain,
    make_supabase_response,
)
from app.api.knowledge import chunk_text


class TestChunkText:
    """Test the chunk_text() utility."""

    def test_single_chunk_for_short_text(self):
        text = "Hello world"
        chunks = chunk_text(text)
        assert len(chunks) == 1
        assert chunks[0] == "Hello world"

    def test_multiple_chunks_for_long_text(self):
        text = "A" * 2000
        chunks = chunk_text(text)
        assert len(chunks) > 1

    def test_chunk_overlap(self):
        text = "A" * 1500  # > 1000 chars
        chunks = chunk_text(text)
        assert len(chunks) >= 2
        # Overlap means end of chunk 1 overlaps start of chunk 2
        assert chunks[0][-200:] == chunks[1][:200]

    def test_empty_text_returns_empty_list(self):
        chunks = chunk_text("")
        assert chunks == []  # start=0, len=0, while loop doesn't execute

    def test_text_over_chunk_size(self):
        text = "B" * 1001
        chunks = chunk_text(text)
        assert len(chunks) >= 2


class TestKnowledgeUpload:
    """Test POST /api/v1/knowledge/upload."""

    async def test_upload_requires_admin(self, client):
        """Non-admin should get 401/403."""
        response = await client.post("/api/v1/knowledge/upload")
        assert response.status_code in (401, 403, 422)

    async def test_upload_rejects_invalid_room_type(
        self, client, auth_admin, mock_supabase
    ):
        response = await client.post(
            "/api/v1/knowledge/upload",
            data={"title": "Test Doc", "room_type": "invalid"},
            files={"file": ("test.txt", b"Some content", "text/plain")},
        )
        assert response.status_code == 400

    async def test_upload_success(
        self, client, auth_admin, mock_supabase, mock_embeddings
    ):
        doc_data = [{"id": "doc-new-1"}]
        mock_supabase.execute.return_value = make_supabase_response(data=doc_data)
        response = await client.post(
            "/api/v1/knowledge/upload",
            data={"title": "Test Doc", "room_type": "me"},
            files={"file": ("test.txt", b"Hello world content", "text/plain")},
        )
        assert response.status_code == 200
        data = response.json()
        assert "document_id" in data
        assert "chunks" in data


class TestKnowledgeListDocuments:
    """Test GET /api/v1/knowledge/documents."""

    async def test_list_requires_admin(self, client):
        response = await client.get("/api/v1/knowledge/documents")
        assert response.status_code in (401, 403)

    async def test_list_returns_documents(self, client, auth_admin, mock_supabase):
        docs = [{"id": "doc-1", "title": "Doc 1", "status": "ready", "room_type": "me"}]
        configure_supabase_chain(mock_supabase, data=docs)
        response = await client.get("/api/v1/knowledge/documents")
        assert response.status_code == 200
        assert len(response.json()) == 1

    async def test_list_with_room_type_filter(self, client, auth_admin, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[])
        response = await client.get("/api/v1/knowledge/documents?room_type=me")
        assert response.status_code == 200


class TestKnowledgeDeleteDocument:
    """Test DELETE /api/v1/knowledge/{document_id}."""

    async def test_delete_requires_admin(self, client):
        response = await client.delete("/api/v1/knowledge/doc-1")
        assert response.status_code in (401, 403)

    async def test_delete_returns_404_when_not_found(
        self, client, auth_admin, mock_supabase
    ):
        mock_supabase.execute.return_value = make_supabase_response(data=None)
        mock_supabase.execute.return_value.data = None
        response = await client.delete("/api/v1/knowledge/nonexistent")
        assert response.status_code == 404

    async def test_delete_success(self, client, auth_admin, mock_supabase):
        mock_supabase.execute.side_effect = [
            make_supabase_response(data={"id": "doc-1"}),  # SELECT check
            make_supabase_response(data=[]),  # DELETE
        ]
        response = await client.delete("/api/v1/knowledge/doc-1")
        assert response.status_code == 200
        assert response.json()["status"] == "deleted"
