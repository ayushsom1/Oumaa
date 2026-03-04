from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from app.api.deps import require_admin
from app.core.supabase import supabase
from app.rag.vector_store import vector_store

router = APIRouter(prefix="/knowledge", tags=["knowledge"])

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB


def chunk_text(text: str) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = start + CHUNK_SIZE
        chunks.append(text[start:end])
        start += CHUNK_SIZE - CHUNK_OVERLAP
    return chunks


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    room_type: str = Form(...),
    user: dict = Depends(require_admin),
):
    if room_type not in ("me", "us", "coach"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="room_type must be one of: me, us, coach",
        )

    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large. Maximum size is 10 MB.",
        )
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be a valid UTF-8 text file (.txt, .md, .csv). Binary files like PDFs are not supported.",
        )

    # Create document record
    doc = (
        supabase.table("knowledge_documents")
        .insert(
            {
                "title": title,
                "source_type": "upload",
                "uploaded_by": user["id"],
                "status": "processing",
                "room_type": room_type,
            }
        )
        .execute()
    )
    doc_id = doc.data[0]["id"]

    # Chunk and embed
    chunks = chunk_text(text)
    for i, chunk in enumerate(chunks):
        await vector_store.add_chunk(chunk, doc_id, i)

    # Update status
    supabase.table("knowledge_documents").update(
        {"status": "ready", "chunk_count": len(chunks)}
    ).eq("id", doc_id).execute()

    return {"document_id": doc_id, "chunks": len(chunks)}


@router.get("/documents")
async def list_documents(room_type: str | None = None, user: dict = Depends(require_admin)):
    query = supabase.table("knowledge_documents").select("*")
    if room_type:
        query = query.eq("room_type", room_type)
    result = query.order("created_at", desc=True).execute()
    return result.data


@router.delete("/{document_id}")
async def delete_document(document_id: str, user: dict = Depends(require_admin)):
    result = (
        supabase.table("knowledge_documents")
        .select("id")
        .eq("id", document_id)
        .maybe_single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Document not found")

    # Cascade deletes chunks via FK
    supabase.table("knowledge_documents").delete().eq("id", document_id).execute()
    return {"status": "deleted"}
