from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Testimonial, User
from schemas import TestimonialCreate, TestimonialUpdate, TestimonialOut
from auth import get_current_user

router = APIRouter()

@router.get("/", response_model=List[TestimonialOut])
def list_testimonials(visible_only: bool = False, db: Session = Depends(get_db)):
    q = db.query(Testimonial)
    if visible_only:
        q = q.filter(Testimonial.visible == True)
    return q.order_by(Testimonial.sort_order).all()

@router.post("/", response_model=TestimonialOut)
def create_testimonial(data: TestimonialCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    t = Testimonial(**data.model_dump())
    db.add(t); db.commit(); db.refresh(t)
    return t

@router.put("/{tid}", response_model=TestimonialOut)
def update_testimonial(tid: int, data: TestimonialUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    t = db.query(Testimonial).filter(Testimonial.id == tid).first()
    if not t:
        raise HTTPException(status_code=404, detail="Not found")
    for k, v in data.model_dump().items():
        setattr(t, k, v)
    db.commit(); db.refresh(t)
    return t

@router.delete("/{tid}")
def delete_testimonial(tid: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    t = db.query(Testimonial).filter(Testimonial.id == tid).first()
    if not t:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(t); db.commit()
    return {"ok": True}
