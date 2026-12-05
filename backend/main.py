from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import os
from dotenv import load_dotenv

load_dotenv()

from database import engine, get_db, Base
from models import *   # ensure all models are imported before create_all
from schemas import StatsOut
from auth import get_current_user
from routers import auth_router, projects, rooms, testimonials, content, settings

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

UPLOAD_DIR   = os.getenv("UPLOAD_DIR", "uploads")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")

os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title="Arav Interiors API",
    description="Backend for Arav Interiors website CMS",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Routers
app.include_router(auth_router.router,   prefix="/api/auth",         tags=["Auth"])
app.include_router(projects.router,      prefix="/api/projects",     tags=["Projects"])
app.include_router(rooms.router,         prefix="/api/rooms",        tags=["Rooms"])
app.include_router(testimonials.router,  prefix="/api/testimonials", tags=["Testimonials"])
app.include_router(content.router,       prefix="/api/content",      tags=["Content"])
app.include_router(settings.router,      prefix="/api/settings",     tags=["Settings"])

@app.get("/")
def root():
    return {"status": "Arav Interiors API is running"}

@app.get("/api/stats", response_model=StatsOut)
def stats(db: Session = Depends(get_db), _=Depends(get_current_user)):
    from models import Project, Room, Testimonial, FaqItem, ProcessStep
    return StatsOut(
        projects      = db.query(Project).count(),
        rooms         = db.query(Room).count(),
        testimonials  = db.query(Testimonial).count(),
        faq_items     = db.query(FaqItem).count(),
        process_steps = db.query(ProcessStep).count(),
    )
