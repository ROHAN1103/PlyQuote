from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict
from database import get_db
from models import SiteSetting, User
from schemas import SettingsBatch
from auth import get_current_user

router = APIRouter()

@router.get("/", response_model=Dict[str, str])
def get_settings(db: Session = Depends(get_db)):
    rows = db.query(SiteSetting).all()
    return {r.key: r.value for r in rows if r.value is not None}

@router.put("/")
def update_settings(data: SettingsBatch, db: Session = Depends(get_db), _=Depends(get_current_user)):
    for item in data.settings:
        row = db.query(SiteSetting).filter(SiteSetting.key == item.key).first()
        if row:
            row.value = item.value
        else:
            db.add(SiteSetting(key=item.key, value=item.value))
    db.commit()
    rows = db.query(SiteSetting).all()
    return {r.key: r.value for r in rows}
