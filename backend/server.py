from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Annotated

import bcrypt
import jwt
from bson import ObjectId
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, BeforeValidator, EmailStr

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ---------- Mongo base helpers ----------
def _validate_object_id(v):
    if isinstance(v, ObjectId):
        return str(v)
    return str(v)

PyObjectId = Annotated[str, BeforeValidator(_validate_object_id)]


# ---------- Auth utils ----------
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def set_auth_cookies(response: Response, access_token: str, refresh_token: str):
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=True, samesite="none", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=True, samesite="none", max_age=604800, path="/")

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ---------- Models ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LeadCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    lead_type: str  # "contact" or "listing"
    name: str
    phone: str
    email: Optional[str] = None
    property_type: Optional[str] = None   # Residential / Commercial (or type/location for contact)
    property_address: Optional[str] = None
    purpose: Optional[str] = None          # Rent / Sell / Management
    message: Optional[str] = None

class Lead(LeadCreate):
    id: str
    status: str = "new"
    created_at: str

class Property(BaseModel):
    id: str
    title: str
    type: str          # Residential / Commercial
    purpose: str       # Rent / Sale
    location: str
    price: str
    bedrooms: int
    bathrooms: int
    area: str
    image: str
    description: str
    featured: bool = False


# ---------- Auth endpoints ----------
@api_router.post("/auth/login")
async def login(payload: LoginRequest, response: Response):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    user_id = str(user["_id"])
    access = create_access_token(user_id, email)
    refresh = create_refresh_token(user_id)
    set_auth_cookies(response, access, refresh)
    return {"id": user_id, "email": user["email"], "name": user.get("name", "Admin"), "role": user.get("role", "admin")}

@api_router.post("/auth/logout")
async def logout(response: Response, current_user: dict = Depends(get_current_user)):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out"}

@api_router.get("/auth/me")
async def me(current_user: dict = Depends(get_current_user)):
    return {"id": current_user["_id"], "email": current_user["email"], "name": current_user.get("name", "Admin"), "role": current_user.get("role", "admin")}

@api_router.post("/auth/refresh")
async def refresh_token_endpoint(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access = create_access_token(str(user["_id"]), user["email"])
        response.set_cookie(key="access_token", value=access, httponly=True, secure=True, samesite="none", max_age=900, path="/")
        return {"message": "refreshed"}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


# ---------- Public: Leads ----------
@api_router.post("/leads", response_model=Lead)
async def create_lead(payload: LeadCreate):
    doc = payload.model_dump()
    doc["status"] = "new"
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.leads.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    return Lead(**doc)


# ---------- Admin: Leads ----------
@api_router.get("/admin/leads", response_model=List[Lead])
async def list_leads(lead_type: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if lead_type:
        query["lead_type"] = lead_type
    leads = await db.leads.find(query).sort("created_at", -1).to_list(1000)
    out = []
    for l in leads:
        l["id"] = str(l["_id"])
        l.pop("_id", None)
        out.append(Lead(**l))
    return out

@api_router.patch("/admin/leads/{lead_id}")
async def update_lead_status(lead_id: str, body: dict, current_user: dict = Depends(get_current_user)):
    new_status = body.get("status")
    if new_status not in ("new", "contacted", "closed"):
        raise HTTPException(status_code=400, detail="Invalid status")
    res = await db.leads.update_one({"_id": ObjectId(lead_id)}, {"$set": {"status": new_status}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"message": "updated"}

@api_router.delete("/admin/leads/{lead_id}")
async def delete_lead(lead_id: str, current_user: dict = Depends(get_current_user)):
    res = await db.leads.delete_one({"_id": ObjectId(lead_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"message": "deleted"}

@api_router.get("/admin/stats")
async def admin_stats(current_user: dict = Depends(get_current_user)):
    total = await db.leads.count_documents({})
    contact = await db.leads.count_documents({"lead_type": "contact"})
    listing = await db.leads.count_documents({"lead_type": "listing"})
    new = await db.leads.count_documents({"status": "new"})
    return {"total": total, "contact": contact, "listing": listing, "new": new}


# ---------- Public: Properties ----------
@api_router.get("/properties", response_model=List[Property])
async def list_properties(purpose: Optional[str] = None, type: Optional[str] = None):
    query = {}
    if purpose:
        query["purpose"] = purpose
    if type:
        query["type"] = type
    props = await db.properties.find(query).to_list(200)
    out = []
    for p in props:
        p["id"] = str(p["_id"])
        p.pop("_id", None)
        out.append(Property(**p))
    return out

@api_router.get("/properties/{property_id}", response_model=Property)
async def get_property(property_id: str):
    p = await db.properties.find_one({"_id": ObjectId(property_id)})
    if not p:
        raise HTTPException(status_code=404, detail="Property not found")
    p["id"] = str(p["_id"])
    p.pop("_id", None)
    return Property(**p)


@api_router.get("/")
async def root():
    return {"message": "Property Being API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000"), "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


SEED_PROPERTIES = [
    {
        "title": "Skyline Residency 3BHK",
        "type": "Residential", "purpose": "Rent", "location": "Vijay Nagar, Indore",
        "price": "₹32,000 / month", "bedrooms": 3, "bathrooms": 3, "area": "1650 sq.ft.",
        "image": "https://images.unsplash.com/photo-1613490493576-7fde63acd811?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "description": "Spacious semi-furnished 3BHK apartment with modular kitchen, covered parking, and 24x7 security in the heart of Vijay Nagar.",
        "featured": True,
    },
    {
        "title": "The Palasia Loft 2BHK",
        "type": "Residential", "purpose": "Rent", "location": "Palasia, Indore",
        "price": "₹24,500 / month", "bedrooms": 2, "bathrooms": 2, "area": "1150 sq.ft.",
        "image": "https://images.unsplash.com/photo-1724582586458-a51791349977?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "description": "Bright, contemporary 2BHK with an open living space, ideal for young professionals near Palasia Square.",
        "featured": True,
    },
    {
        "title": "Nipania Garden Villa",
        "type": "Residential", "purpose": "Sale", "location": "Nipania, Indore",
        "price": "₹1.75 Cr", "bedrooms": 4, "bathrooms": 4, "area": "3200 sq.ft.",
        "image": "https://images.unsplash.com/photo-1706808849780-7a04fbac83ef?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "description": "Independent luxury villa with private garden, terrace, and premium fittings in a gated Nipania community.",
        "featured": True,
    },
    {
        "title": "MR-10 Commercial Space",
        "type": "Commercial", "purpose": "Rent", "location": "MR 10, Indore",
        "price": "₹85,000 / month", "bedrooms": 0, "bathrooms": 2, "area": "2400 sq.ft.",
        "image": "https://images.unsplash.com/photo-1560250097-0b93528c311a?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "description": "Prime office/retail frontage on MR-10 with high footfall, ample parking and modern facade.",
        "featured": False,
    },
    {
        "title": "Rau Township 2BHK",
        "type": "Residential", "purpose": "Rent", "location": "Rau, Indore",
        "price": "₹18,000 / month", "bedrooms": 2, "bathrooms": 2, "area": "980 sq.ft.",
        "image": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "description": "Affordable, well-connected 2BHK near Rau bypass — perfect for families and working couples.",
        "featured": False,
    },
    {
        "title": "Scheme 140 Premium Flat",
        "type": "Residential", "purpose": "Sale", "location": "Scheme 140, Indore",
        "price": "₹92 Lakh", "bedrooms": 3, "bathrooms": 3, "area": "1850 sq.ft.",
        "image": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "description": "New-construction 3BHK with clubhouse, gym and children's play area in a fast-developing corridor.",
        "featured": False,
    },
]


@app.on_event("startup")
async def startup():
    # Indexes
    await db.users.create_index("email", unique=True)
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "email": admin_email, "password_hash": hash_password(admin_password),
            "name": "Admin", "role": "admin", "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        logger.info("Updated admin password")
    # Seed properties
    if await db.properties.count_documents({}) == 0:
        await db.properties.insert_many([dict(p) for p in SEED_PROPERTIES])
        logger.info("Seeded properties")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
