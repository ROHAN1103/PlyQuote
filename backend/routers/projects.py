from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Project, User
from schemas import ProjectCreate, ProjectUpdate, ProjectOut, ImageUploadOut
from auth import get_current_user
import os, uuid, shutil

router = APIRouter()
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")

# Public
@router.get("/", response_model=List[ProjectOut])
def list_projects(visible_only: bool = False, db: Session = Depends(get_db)):
    q = db.query(Project)
    if visible_only:
        q = q.filter(Project.visible == True)
    return q.order_by(Project.sort_order, Project.created_at).all()

# Admin — create
@router.post("/", response_model=ProjectOut)
def create_project(data: ProjectCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    proj = Project(**data.model_dump())
    db.add(proj); db.commit(); db.refresh(proj)
    return proj

# Admin — update
@router.put("/{pid}", response_model=ProjectOut)
def update_project(pid: int, data: ProjectUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    proj = db.query(Project).filter(Project.id == pid).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    for k, v in data.model_dump().items():
        setattr(proj, k, v)
    db.commit(); db.refresh(proj)
    return proj

# Admin — delete
@router.delete("/{pid}")
def delete_project(pid: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    proj = db.query(Project).filter(Project.id == pid).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(proj); db.commit()
    return {"ok": True}

# Admin — upload image
@router.post("/{pid}/image", response_model=ImageUploadOut)
async def upload_project_image(pid: int, file: UploadFile = File(...), db: Session = Depends(get_db), _=Depends(get_current_user)):
    proj = db.query(Project).filter(Project.id == pid).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    ext      = os.path.splitext(file.filename)[1].lower()
    fname    = f"project_{pid}_{uuid.uuid4().hex[:8]}{ext}"
    dest     = os.path.join(UPLOAD_DIR, fname)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    with open(dest, "wb") as buf:
        shutil.copyfileobj(file.file, buf)
    url = f"/uploads/{fname}"
    proj.image_url = url
    db.commit()
    return ImageUploadOut(url=url, filename=fname)
