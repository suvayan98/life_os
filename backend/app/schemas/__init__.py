from datetime import date, datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# --- Auth & User ---
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=200)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(ORMModel):
    id: str
    email: EmailStr
    full_name: str
    avatar_url: Optional[str] = None
    is_active: bool
    is_verified: bool
    created_at: datetime


# --- Tasks ---
class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    description: Optional[str] = None
    priority: str = Field(default="medium", pattern="^(low|medium|high)$")
    category: str = Field(default="Personal", max_length=60)
    due_date: Optional[date] = None
    scheduled_start: Optional[datetime] = None
    scheduled_end: Optional[datetime] = None
    recurrence_rule: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=300)
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = Field(default=None, pattern="^(low|medium|high)$")
    category: Optional[str] = None
    due_date: Optional[date] = None
    scheduled_start: Optional[datetime] = None
    scheduled_end: Optional[datetime] = None
    recurrence_rule: Optional[str] = None
    completed: Optional[bool] = None


class TaskOut(ORMModel):
    id: str
    title: str
    description: Optional[str]
    status: str
    priority: str
    category: str
    due_date: Optional[date]
    scheduled_start: Optional[datetime]
    scheduled_end: Optional[datetime]
    recurrence_rule: Optional[str]
    completed: bool
    created_at: datetime


# --- Events ---
class EventCreate(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    description: Optional[str] = None
    location: Optional[str] = None
    start_time: datetime
    end_time: datetime
    all_day: bool = False
    category: str = "Work"
    source: str = "manual"
    confidence: Optional[float] = None


class EventOut(ORMModel):
    id: str
    title: str
    description: Optional[str]
    location: Optional[str]
    start_time: datetime
    end_time: datetime
    all_day: bool
    category: str
    source: str
    confidence: Optional[float]
    created_at: datetime


# --- Reminders ---
class ReminderCreate(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    remind_at: datetime
    channel: str = "in_app"


class ReminderOut(ORMModel):
    id: str
    title: str
    remind_at: datetime
    channel: str
    is_completed: bool


# --- Habits ---
class HabitCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: Optional[str] = None
    frequency: str = Field(default="daily", pattern="^(daily|weekly)$")
    target_count: int = Field(default=1, ge=1)
    color: str = "#6366F1"


class HabitOut(ORMModel):
    id: str
    name: str
    description: Optional[str]
    frequency: str
    target_count: int
    color: str
    streak_current: int
    streak_best: int
    archived: bool


# --- Money ---
class TransactionCreate(BaseModel):
    type: str = Field(pattern="^(income|expense)$")
    amount: float = Field(gt=0)
    currency: str = "USD"
    category: str = Field(min_length=1, max_length=60)
    merchant: str = Field(min_length=1, max_length=200)
    description: Optional[str] = None
    account_name: str = "Checking"
    occurred_on: date


class TransactionOut(ORMModel):
    id: str
    type: str
    amount: float
    currency: str
    category: str
    merchant: str
    description: Optional[str]
    account_name: str
    occurred_on: date


class BudgetCreate(BaseModel):
    category: str
    month: str = Field(pattern=r"^\d{4}-\d{2}$")
    limit_amount: float = Field(gt=0)


class BudgetOut(ORMModel):
    id: str
    category: str
    month: str
    limit_amount: float


class SavingsGoalCreate(BaseModel):
    name: str
    category: str = "General"
    target_amount: float = Field(gt=0)
    current_amount: float = Field(default=0, ge=0)
    target_date: Optional[date] = None


class SavingsGoalOut(ORMModel):
    id: str
    name: str
    category: str
    target_amount: float
    current_amount: float
    target_date: Optional[date]


# --- Documents & Notes ---
class DocumentOut(ORMModel):
    id: str
    title: str
    filename: str
    mime_type: str
    size_bytes: int
    folder: str
    tags: list[str]
    ai_summary: Optional[str]
    expiry_date: Optional[date]
    created_at: datetime


class NoteCreate(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    content_md: str = ""
    folder: str = "Inbox"
    tags: list[str] = Field(default_factory=list)
    linked_note_ids: list[str] = Field(default_factory=list)
    is_pinned: bool = False


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content_md: Optional[str] = None
    folder: Optional[str] = None
    tags: Optional[list[str]] = None
    linked_note_ids: Optional[list[str]] = None
    is_pinned: Optional[bool] = None


class NoteOut(ORMModel):
    id: str
    title: str
    content_md: str
    folder: str
    tags: list[str]
    linked_note_ids: list[str]
    is_pinned: bool
    updated_at: datetime


# --- AI & SnapPlan ---
class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str = Field(min_length=1, max_length=4000)


class ChatResponse(BaseModel):
    conversation_id: str
    reply: str
    tool_calls: list[dict[str, Any]] = Field(default_factory=list)


class SnapPlanExtraction(BaseModel):
    title: Optional[str] = None
    date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    confidence: float = 0.0
    missing_fields: list[str] = Field(default_factory=list)
    conflicts: list[str] = Field(default_factory=list)
    raw_text: str = ""
