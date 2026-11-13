from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from typing import List
import schemas
import models

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/stats", response_model=List[schemas.DashboardStat])
def get_stats():
    # Return mock stats matching the frontend exactly
    return [
        {"title": "Total Inspections", "value": "24", "change": "+8 this month"},
        {"title": "Defects Detected", "value": "17", "change": "Across recent inspections"},
        {"title": "Pending Review", "value": "4", "change": "Awaiting human review"},
        {"title": "Reviewed", "value": "20", "change": "Human-reviewed inspections"}
    ]

@router.get("/recent-inspections", response_model=List[schemas.RecentInspection])
def get_recent_inspections(db: Session = Depends(get_db)):
    inspections = db.query(models.Inspection).order_by(models.Inspection.id.desc()).limit(5).all()
    if not inspections:
        # Seed mock data matching the frontend
        return [
            {"id": "INS-024", "name": "PCB_Board_024.jpg", "date": "Today, 10:42 AM", "defects": 2, "status": "Needs Review"},
            {"id": "INS-023", "name": "PCB_Board_023.jpg", "date": "Today, 09:18 AM", "defects": 0, "status": "Passed"},
            {"id": "INS-022", "name": "PCB_Board_022.jpg", "date": "Yesterday, 04:35 PM", "defects": 3, "status": "Needs Review"},
            {"id": "INS-021", "name": "PCB_Board_021.jpg", "date": "Yesterday, 01:12 PM", "defects": 1, "status": "Reviewed"},
            {"id": "INS-020", "name": "PCB_Board_020.jpg", "date": "Sep 16, 11:06 AM", "defects": 0, "status": "Passed"}
        ]
    
    return [{"id": i.id, "name": i.name, "date": i.date, "defects": i.defects, "status": i.status} for i in inspections]
