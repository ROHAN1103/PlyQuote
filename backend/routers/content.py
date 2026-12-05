from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import ProcessStep, FaqItem, User
from schemas import ProcessStepUpdate, ProcessStepOut, FaqCreate, FaqUpdate, FaqOut
from auth import get_current_user

router = APIRouter()

# Process steps
@router.get("/process", response_model=List[ProcessStepOut])
def list_process(db: Session = Depends(get_db)):
    return db.query(ProcessStep).order_by(ProcessStep.sort_order).all()

@router.put("/process/{sid}", response_model=ProcessStepOut)
def update_step(sid: int, data: ProcessStepUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    s = db.query(ProcessStep).filter(ProcessStep.id == sid).first()
    if not s:
        raise HTTPException(status_code=404, detail="Step not found")
    for k, v in data.model_dump().items():
        setattr(s, k, v)
    db.commit(); db.refresh(s)
    return s

# FAQ
@router.get("/faq", response_model=List[FaqOut])
def list_faq(db: Session = Depends(get_db)):
    return db.query(FaqItem).order_by(FaqItem.sort_order).all()

@router.post("/faq", response_model=FaqOut)
def create_faq(data: FaqCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    f = FaqItem(**data.model_dump())
    db.add(f); db.commit(); db.refresh(f)
    return f

@router.put("/faq/{fid}", response_model=FaqOut)
def update_faq(fid: int, data: FaqUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    f = db.query(FaqItem).filter(FaqItem.id == fid).first()
    if not f:
        raise HTTPException(status_code=404, detail="Not found")
    for k, v in data.model_dump().items():
        setattr(f, k, v)
    db.commit(); db.refresh(f)
    return f

@router.delete("/faq/{fid}")
def delete_faq(fid: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    f = db.query(FaqItem).filter(FaqItem.id == fid).first()
    if not f:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(f); db.commit()
    return {"ok": True}
