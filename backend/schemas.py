from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime

# Auth
class LoginRequest(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):
    id: int
    email: str
    name: Optional[str]
    model_config = {"from_attributes": True}

# Projects
class ProjectBase(BaseModel):
    title: str
    type: str
    area: str
    image_url: Optional[str] = None
    sort_order: int = 0
    visible: bool = True

class ProjectCreate(ProjectBase): pass
class ProjectUpdate(ProjectBase): pass

class ProjectOut(ProjectBase):
    id: int
    created_at: Optional[datetime]
    updated_at: Optional[datetime]
    model_config = {"from_attributes": True}

# Rooms
class RoomBase(BaseModel):
    label: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    tags: List[str] = []
    sort_order: int = 0

class RoomUpdate(BaseModel):
    label: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    tags: Optional[List[str]] = None

class RoomOut(RoomBase):
    id: int
    model_config = {"from_attributes": True}

# Testimonials
class TestimonialBase(BaseModel):
    name: str
    location: Optional[str] = None
    project_type: Optional[str] = None
    quote: str
    sort_order: int = 0
    visible: bool = True

class TestimonialCreate(TestimonialBase): pass
class TestimonialUpdate(TestimonialBase): pass

class TestimonialOut(TestimonialBase):
    id: int
    model_config = {"from_attributes": True}

# Process Steps
class ProcessStepBase(BaseModel):
    number: str
    title: str
    duration: Optional[str] = None
    description: Optional[str] = None
    bullets: List[str] = []
    sort_order: int = 0

class ProcessStepUpdate(ProcessStepBase): pass

class ProcessStepOut(ProcessStepBase):
    id: int
    model_config = {"from_attributes": True}

# FAQ
class FaqBase(BaseModel):
    question: str
    answer: str
    sort_order: int = 0

class FaqCreate(FaqBase): pass
class FaqUpdate(FaqBase): pass

class FaqOut(FaqBase):
    id: int
    model_config = {"from_attributes": True}

# Settings
class SettingItem(BaseModel):
    key: str
    value: Optional[str]

class SettingsBatch(BaseModel):
    settings: List[SettingItem]

class ImageUploadOut(BaseModel):
    url: str
    filename: str

class StatsOut(BaseModel):
    projects: int
    rooms: int
    testimonials: int
    faq_items: int
    process_steps: int
