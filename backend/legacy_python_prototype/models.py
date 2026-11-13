from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)

class Inspection(Base):
    __tablename__ = "inspections"
    id = Column(String, primary_key=True, index=True) # e.g. INS-025
    name = Column(String)
    image_url = Column(String)
    date = Column(String) # For simplicity matching frontend
    defects = Column(Integer, default=0)
    status = Column(String) # Passed, Needs Review, Reviewed
    
    findings = relationship("Finding", back_populates="inspection")

class Finding(Base):
    __tablename__ = "findings"
    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(String, ForeignKey("inspections.id"))
    title = Column(String)
    description = Column(String)
    severity = Column(String) # High, Medium, Low
    decision = Column(String, nullable=True) # confirmed, incorrect
    
    inspection = relationship("Inspection", back_populates="findings")
