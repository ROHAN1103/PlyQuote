from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"
    id           = Column(Integer, primary_key=True, index=True)
    email        = Column(String(255), unique=True, index=True, nullable=False)
    name         = Column(String(255))
    password_hash= Column(String(255), nullable=False)
    is_active    = Column(Boolean, default=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

class Project(Base):
    __tablename__ = "projects"
    id         = Column(Integer, primary_key=True, index=True)
    title      = Column(String(255), nullable=False)
    type       = Column(String(100), nullable=False)
    area       = Column(String(100), nullable=False)
    image_url  = Column(String(500))
    sort_order = Column(Integer, default=0)
    visible    = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class Room(Base):
    __tablename__ = "rooms"
    id          = Column(Integer, primary_key=True, index=True)
    label       = Column(String(100), nullable=False)
    slug        = Column(String(50), unique=True, nullable=False)
    description = Column(Text)
    image_url   = Column(String(500))
    tags        = Column(JSONB, default=[])
    sort_order  = Column(Integer, default=0)

class Testimonial(Base):
    __tablename__ = "testimonials"
    id           = Column(Integer, primary_key=True, index=True)
    name         = Column(String(255), nullable=False)
    location     = Column(String(255))
    project_type = Column(String(100))
    quote        = Column(Text, nullable=False)
    sort_order   = Column(Integer, default=0)
    visible      = Column(Boolean, default=True)

class ProcessStep(Base):
    __tablename__ = "process_steps"
    id          = Column(Integer, primary_key=True, index=True)
    number      = Column(String(10), nullable=False)
    title       = Column(String(255), nullable=False)
    duration    = Column(String(50))
    description = Column(Text)
    bullets     = Column(JSONB, default=[])
    sort_order  = Column(Integer, default=0)

class FaqItem(Base):
    __tablename__ = "faq_items"
    id         = Column(Integer, primary_key=True, index=True)
    question   = Column(String(500), nullable=False)
    answer     = Column(Text, nullable=False)
    sort_order = Column(Integer, default=0)

class SiteSetting(Base):
    __tablename__ = "site_settings"
    key        = Column(String(100), primary_key=True)
    value      = Column(Text)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
