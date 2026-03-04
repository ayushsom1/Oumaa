from fastapi import APIRouter, Depends
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/verify")
async def verify_token(user: dict = Depends(get_current_user)):
    return {"user_id": user["id"], "email": user["email"], "role": user["role"]}


@router.get("/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"user_id": user["id"], "email": user["email"], "role": user["role"]}
