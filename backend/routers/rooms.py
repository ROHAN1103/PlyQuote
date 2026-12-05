from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Room, User
from schemas import RoomOut, RoomUpdate, ImageUploadOut
from auth import get_current_user
import os, uuid, shutil

router = APIRouter()
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")

@router.get("/", response_model=List[RoomOut])
def list_rooms(db: Session = Depends(get_db)):
    return db.query(Room).order_by(Room.sort_order).all()

@router.put("/{slug}", response_model=RoomOut)
def update_room(slug: str, data: RoomUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    room = db.query(Room).filter(Room.slug == slug).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    for k, v in data.model_dump(exclude_none=True).items():
        setattr(room, k, v)
    db.commit(); db.refresh(room)
    return room

@router.post("/{slug}/image", response_model=ImageUploadOut)
async def upload_room_image(slug: str, file: UploadFile = File(...), db: Session = Depends(get_db), _=Depends(get_current_user)):
    room = db.query(Room).filter(Room.slug == slug).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    ext   = os.path.splitext(file.filename)[1].lower()
    fname = f"room_{slug}_{uuid.uuid4().hex[:8]}{ext}"
    dest  = os.path.join(UPLOAD_DIR, fname)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    with open(dest, "wb") as buf:
        shutil.copyfileobj(file.file, buf)
    url = f"/uploads/{fname}"
    room.image_url = url
    db.commit()
    return ImageUploadOut(url=url, filename=fname)
