from pydantic import BaseModel
from typing import List, Optional

class UserLogin(BaseModel):
    email: str
    password: str

class UserSignup(BaseModel):
    name: str
    email: str
    password: str

class UserOut(BaseModel):
    name: str
    email: str

class AuthResponse(BaseModel):
    token: str
    user: UserOut

class DashboardStat(BaseModel):
    title: str
    value: str
    change: str

class RecentInspection(BaseModel):
    id: str
    name: str
    date: str
    defects: int
    status: str

class FindingBase(BaseModel):
    id: int
    title: str
    description: str
    severity: str
    decision: Optional[str] = None

class InspectionUploadResponse(BaseModel):
    id: str
    imageUrl: str
    fileName: str

class InspectionDetail(BaseModel):
    id: str
    imageUrl: str
    fileName: str
    status: str
    findings: List[FindingBase]

class ReviewSubmit(BaseModel):
    decision: str
    comment: Optional[str] = None
    findings: List[FindingBase]
