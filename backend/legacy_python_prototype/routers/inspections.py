from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import schemas
import models
import uuid

router = APIRouter(prefix="/api/inspections", tags=["inspections"])

@router.post("", response_model=schemas.InspectionUploadResponse)
def upload_inspection(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # Simulate saving file and creating inspection record
    inspection_id = f"INS-025" # Hardcoded next ID for mock
    
    # Check if exists in DB to prevent unique constraint error on mock ID
    existing = db.query(models.Inspection).filter(models.Inspection.id == inspection_id).first()
    if not existing:
        new_inspection = models.Inspection(
            id=inspection_id,
            name=file.filename,
            image_url=f"/uploads/{file.filename}",
            date="Today, Just now",
            defects=3,
            status="Needs Review"
        )
        db.add(new_inspection)
        
        # Add mock findings
        findings = [
            models.Finding(inspection_id=inspection_id, title="Possible soldering issue", description="Potential irregularity detected around a component connection.", severity="Medium"),
            models.Finding(inspection_id=inspection_id, title="Component area anomaly", description="An area differs from the expected visual pattern.", severity="High"),
            models.Finding(inspection_id=inspection_id, title="Surface-level defect", description="A visible surface variation was flagged for review.", severity="Low")
        ]
        db.add_all(findings)
        db.commit()
    
    return {
        "id": inspection_id,
        "imageUrl": f"/uploads/{file.filename}",
        "fileName": file.filename
    }

@router.get("/{inspection_id}", response_model=schemas.InspectionDetail)
def get_inspection(inspection_id: str, db: Session = Depends(get_db)):
    inspection = db.query(models.Inspection).filter(models.Inspection.id == inspection_id).first()
    if not inspection:
        # Return mock data if not in DB to make sure UI can render
        return {
            "id": inspection_id,
            "imageUrl": "/uploads/mock.jpg",
            "fileName": "PCB_Board.jpg",
            "status": "Needs Review",
            "findings": [
                {"id": 1, "title": "Possible soldering issue", "description": "Potential irregularity detected around a component connection.", "severity": "Medium"},
                {"id": 2, "title": "Component area anomaly", "description": "An area differs from the expected visual pattern.", "severity": "High"},
                {"id": 3, "title": "Surface-level defect", "description": "A visible surface variation was flagged for review.", "severity": "Low"}
            ]
        }
    
    findings = [{"id": f.id, "title": f.title, "description": f.description, "severity": f.severity, "decision": f.decision} for f in inspection.findings]
    return {
        "id": inspection.id,
        "imageUrl": inspection.image_url,
        "fileName": inspection.name,
        "status": inspection.status,
        "findings": findings
    }

@router.post("/{inspection_id}/review")
def submit_review(inspection_id: str, review: schemas.ReviewSubmit, db: Session = Depends(get_db)):
    inspection = db.query(models.Inspection).filter(models.Inspection.id == inspection_id).first()
    if inspection:
        inspection.status = "Reviewed" if review.decision == "pass" else "Needs Review"
        for finding_data in review.findings:
            db_finding = db.query(models.Finding).filter(models.Finding.id == finding_data.id).first()
            if db_finding:
                db_finding.decision = finding_data.decision
        db.commit()
    
    return {"success": True}
