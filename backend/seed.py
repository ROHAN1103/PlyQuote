"""
Seed the database with initial data.
Run once: python seed.py
"""
import os
from dotenv import load_dotenv
load_dotenv()

from database import SessionLocal, engine, Base
from models import User, Project, Room, Testimonial, ProcessStep, FaqItem, SiteSetting
from auth import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ── Admin user ──────────────────────────────────────────
admin_email    = os.getenv("ADMIN_EMAIL", "admin@aravinteriors.com")
admin_password = os.getenv("ADMIN_PASSWORD", "Admin@1234")
admin_name     = os.getenv("ADMIN_NAME", "Arav Admin")

if not db.query(User).filter(User.email == admin_email).first():
    db.add(User(email=admin_email, name=admin_name, password_hash=hash_password(admin_password)))
    print(f"✓ Admin created: {admin_email} / {admin_password}")
else:
    print(f"  Admin already exists: {admin_email}")

# ── Rooms ───────────────────────────────────────────────
rooms_data = [
    {"label":"Living Room","slug":"living",  "description":"From statement sofas to custom TV units — we design living rooms around how your family gathers.","tags":["Sofas","TV Units","False Ceiling","Storage Walls","Lighting"],"sort_order":1},
    {"label":"Kitchen",    "slug":"kitchen", "description":"Modular and semi-modular kitchens built for Indian cooking — with the right storage and surfaces.","tags":["L-Shaped","U-Shaped","Straight","Parallel","Island Kitchens"],"sort_order":2},
    {"label":"Bedroom",    "slug":"bedroom", "description":"Wardrobes, beds, headboards, and ambient lighting designed around how you sleep and start your day.","tags":["Wardrobes","Beds","Headboards","Study Nooks","Lighting"],"sort_order":3},
    {"label":"Study",      "slug":"study",   "description":"A quiet, considered workspace with custom shelving, ergonomic desks, and focused lighting.","tags":["Bookshelves","Desks","Cabinets","Cable Management","Lighting"],"sort_order":4},
    {"label":"Bathroom",   "slug":"bathroom","description":"Vanities, tiles, fixtures and storage — designed to feel like a retreat.","tags":["Vanities","Tiles","Shower Enclosures","Lighting","Storage"],"sort_order":5},
    {"label":"Balcony",    "slug":"balcony", "description":"Outdoor furniture, planters, and weather-resistant decking — turning dead space into your favourite room.","tags":["Outdoor Seating","Planters","Pergolas","Decking","Lighting"],"sort_order":6},
]
for r in rooms_data:
    if not db.query(Room).filter(Room.slug == r["slug"]).first():
        db.add(Room(**r))
print(f"✓ Rooms seeded ({len(rooms_data)})")

# ── Projects ────────────────────────────────────────────
projects_data = [
    {"title":"3BHK in Whitefield",         "type":"Full Home",   "area":"Whitefield",      "image_url":"/images/projects/whitefield-3bhk.jpg",         "sort_order":1},
    {"title":"Luxury Kitchen, JP Nagar",   "type":"Kitchen",     "area":"JP Nagar",        "image_url":"/images/projects/jp-nagar-kitchen.jpg",         "sort_order":2},
    {"title":"Master Suite, Indiranagar",  "type":"Bedroom",     "area":"Indiranagar",     "image_url":"/images/projects/indiranagar-bedroom.jpg",      "sort_order":3},
    {"title":"Home Office, Koramangala",   "type":"Study Room",  "area":"Koramangala",     "image_url":"/images/projects/koramangala-study.jpg",        "sort_order":4},
    {"title":"2BHK Full Home, HSR Layout", "type":"Full Home",   "area":"HSR Layout",      "image_url":"/images/projects/hsr-fullhome.jpg",             "sort_order":5},
    {"title":"Bathroom Remodel, Jayanagar","type":"Bathroom",    "area":"Jayanagar",       "image_url":"/images/projects/jayanagar-bathroom.jpg",       "sort_order":6},
    {"title":"Terrace Balcony, Sarjapur",  "type":"Balcony",     "area":"Sarjapur Road",   "image_url":"/images/projects/sarjapur-balcony.jpg",         "sort_order":7},
    {"title":"Modern Kitchen, Marathahalli","type":"Kitchen",    "area":"Marathahalli",    "image_url":"/images/projects/marathahalli-kitchen.jpg",     "sort_order":8},
    {"title":"Full Home, Hennur",          "type":"Full Home",   "area":"Hennur",          "image_url":"/images/projects/hennur-fullhome.jpg",          "sort_order":9},
    {"title":"Study Room, Bellandur",      "type":"Study Room",  "area":"Bellandur",       "image_url":"/images/projects/bellandur-study.jpg",          "sort_order":10},
    {"title":"Living Room, Bannerghatta",  "type":"Living Room", "area":"Bannerghatta Rd", "image_url":"/images/projects/bannerghatta-living.jpg",      "sort_order":11},
    {"title":"Kitchen Revamp, Eco City",   "type":"Kitchen",     "area":"Electronic City", "image_url":"/images/projects/ecocity-kitchen.jpg",          "sort_order":12},
]
for p in projects_data:
    if not db.query(Project).filter(Project.title == p["title"]).first():
        db.add(Project(**p))
print(f"✓ Projects seeded ({len(projects_data)})")

# ── Testimonials ────────────────────────────────────────
testi_data = [
    {"name":"Priya Nair",           "location":"Whitefield, Bangalore", "project_type":"Full Home, 3BHK",        "quote":"Arav turned a blank 3BHK into something that actually feels like us. The designer understood our chaotic lifestyle and worked with it, not against it.","sort_order":1},
    {"name":"Rahul & Anjali Mehta", "location":"Indiranagar, Bangalore","project_type":"Modular Kitchen Remodel","quote":"We'd been procrastinating on our kitchen for two years. Arav did it in six weeks, within our exact budget. Worth every rupee.","sort_order":2},
    {"name":"Karthik Srinivasan",   "location":"Koramangala, Bangalore","project_type":"Study Room & Bedroom",   "quote":"The 3D visualisations alone convinced me. What they rendered is exactly what I got — no surprises, no shortcuts.","sort_order":3},
]
for t in testi_data:
    if not db.query(Testimonial).filter(Testimonial.name == t["name"]).first():
        db.add(Testimonial(**t))
print(f"✓ Testimonials seeded ({len(testi_data)})")

# ── Process Steps ───────────────────────────────────────
steps_data = [
    {"number":"01","title":"Book a Free Consultation","duration":"Day 1",    "description":"A 45-minute conversation at your home or over video. Your designer asks about your lifestyle, tastes, budget, and timeline.","bullets":["Site visit to understand your space","Discussion of style and needs","Initial budget scoping","Timeline agreement"],"sort_order":1},
    {"number":"02","title":"Design & Approval",        "duration":"Week 1–3", "description":"3D visualisations, material samples, and a room-by-room cost breakdown. You approve before anything starts.","bullets":["3D walkthrough of every room","Material and finish samples","Detailed itemised quote","Up to 3 revision rounds"],"sort_order":2},
    {"number":"03","title":"Manufacturing",             "duration":"Week 3–7", "description":"All modular pieces manufactured in our Bangalore factory with precision engineering and QC checks.","bullets":["Factory-made, accurate","QC inspection before dispatch","Real-time project tracker","Dedicated project manager"],"sort_order":3},
    {"number":"04","title":"Site Work & Civil",         "duration":"Week 4–8", "description":"Electrical, plumbing, false ceiling, flooring, painting — all running in parallel, coordinated by your PM.","bullets":["Civil, painting, flooring","False ceiling & electrical","Plumbing & sanitary fixtures","Daily updates via WhatsApp"],"sort_order":4},
    {"number":"05","title":"Installation & Handover",   "duration":"Week 7–10","description":"Modular pieces installed, punch list addressed, full walkthrough with you before handover.","bullets":["Modular installation in 2–3 days","Full punch list resolution","Walkthrough with you","10-year warranty documentation"],"sort_order":5},
]
for s in steps_data:
    if not db.query(ProcessStep).filter(ProcessStep.number == s["number"]).first():
        db.add(ProcessStep(**s))
print(f"✓ Process steps seeded ({len(steps_data)})")

# ── FAQ ─────────────────────────────────────────────────
faq_data = [
    {"question":"How long does a full home interior take?",       "answer":"For a standard 3BHK, we typically complete the full project in 60 to 90 days. Modular kitchens and wardrobes are delivered in 30–45 days.","sort_order":1},
    {"question":"Do you have a fixed price guarantee?",           "answer":"Yes. The quote you receive after the design phase is what you pay. Any scope changes are priced separately before we proceed.","sort_order":2},
    {"question":"Can I see my design in 3D before work starts?",  "answer":"Absolutely. Every project includes detailed 3D visualisations of each room, along with material samples. You approve before any work begins.","sort_order":3},
    {"question":"What does the 10-year warranty cover?",          "answer":"All modular furniture and civil work — wardrobes, kitchen units, TV units, false ceilings, and flooring. Manufacturer warranties on appliances follow their own terms.","sort_order":4},
    {"question":"Do you work in all parts of Bangalore?",         "answer":"Yes — Whitefield, Sarjapur Road, Indiranagar, Jayanagar, Hennur, Electronic City, and everywhere in between.","sort_order":5},
]
for f in faq_data:
    if not db.query(FaqItem).filter(FaqItem.question == f["question"]).first():
        db.add(FaqItem(**f))
print(f"✓ FAQ items seeded ({len(faq_data)})")

# ── Site settings ───────────────────────────────────────
default_settings = {
    "phone":          "+91 98765 43210",
    "whatsapp":       "919876543210",
    "email":          "hello@aravinteriors.com",
    "address":        "12/4, 100 Feet Road, Indiranagar, Bangalore — 560038",
    "hours":          "Mon–Sat, 10 am – 7 pm",
    "instagram_url":  "https://instagram.com",
    "facebook_url":   "https://facebook.com",
    "stat_homes":     "2,400+",
    "stat_days":      "45 Days",
    "stat_warranty":  "10yr",
    "about_story_1":  "Arav Interiors was founded in Bangalore by a team who believed good interiors shouldn't require a long waiting list or a willingness to compromise.",
    "about_story_2":  "Eight years and 2,400 homes later, we still start every project the same way: by listening to your life first, budget second.",
}
for k, v in default_settings.items():
    if not db.query(SiteSetting).filter(SiteSetting.key == k).first():
        db.add(SiteSetting(key=k, value=v))
print(f"✓ Site settings seeded ({len(default_settings)})")

db.commit()
db.close()
print("\n✅ Seed complete!")
