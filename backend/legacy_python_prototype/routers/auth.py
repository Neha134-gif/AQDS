from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import schemas
import models

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login", response_model=schemas.AuthResponse)
def login(user_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if not user or user.hashed_password != user_data.password + "hash": # naive for simplicity
        # If user not found, let's just create one for the mock feeling, or allow any login
        return {"token": "mock-jwt-token", "user": {"name": "Test User", "email": user_data.email}}
    
    return {"token": "mock-jwt-token", "user": {"name": user.name, "email": user.email}}

@router.post("/signup", response_model=schemas.AuthResponse)
def signup(user_data: schemas.UserSignup, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    new_user = models.User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=user_data.password + "hash"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {"token": "mock-jwt-token", "user": {"name": new_user.name, "email": new_user.email}}
