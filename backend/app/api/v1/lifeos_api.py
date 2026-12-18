from datetime import date, datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, record_audit_log
from app.core.config import get_settings
from app.db.session import get_db
from app.models import (
    AIConversation,
    AIMessage,
    Budget,
    Document,
    EmailConnection,
    Event,
    ExtractedEmailEvent,
    Habit,
    HabitLog,
    Note,
    Reminder,
    SavingsGoal,
    Task,
    Transaction,
    User,
)
from app.schemas import (
    BudgetCreate,
    BudgetOut,
    ChatRequest,
    ChatResponse,
    DocumentOut,
    EventCreate,
    EventOut,
    HabitCreate,
    HabitOut,
    NoteCreate,
    NoteOut,
    NoteUpdate,
    ReminderCreate,
    ReminderOut,
    SavingsGoalCreate,
    SavingsGoalOut,
    SnapPlanExtraction,
    TaskCreate,
    TaskOut,
    TaskUpdate,
    TransactionCreate,
    TransactionOut,
)
from app.services.ai_service import extract_event_from_image_bytes, generate_ai_reply
from app.services.storage import StorageService

settings = get_settings()
storage = StorageService()
router = APIRouter(tags=["LifeOS Workspace"])


# --- Tasks ---
@router.get("/tasks", response_model=list[TaskOut])
def list_tasks(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Task).filter(Task.user_id == user.id).order_by(Task.created_at.desc()).all()


@router.post("/tasks", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = Task(user_id=user.id, **payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(
    task_id: str, payload: TaskUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(task, k, v)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()


# --- Events ---
@router.get("/events", response_model=list[EventOut])
def list_events(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Event).filter(Event.user_id == user.id).order_by(Event.start_time.asc()).all()


@router.post("/events", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(payload: EventCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    event = Event(user_id=user.id, **payload.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


# --- Reminders ---
@router.get("/reminders", response_model=list[ReminderOut])
def list_reminders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Reminder).filter(Reminder.user_id == user.id).order_by(Reminder.remind_at.asc()).all()


@router.post("/reminders", response_model=ReminderOut, status_code=status.HTTP_201_CREATED)
def create_reminder(
    payload: ReminderCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    reminder = Reminder(user_id=user.id, **payload.model_dump())
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


# --- Habits ---
@router.get("/habits", response_model=list[HabitOut])
def list_habits(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Habit).filter(Habit.user_id == user.id, Habit.archived.is_(False)).all()


@router.post("/habits", response_model=HabitOut, status_code=status.HTTP_201_CREATED)
def create_habit(payload: HabitCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    habit = Habit(user_id=user.id, **payload.model_dump())
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return habit


@router.post("/habits/{habit_id}/toggle")
def toggle_habit_log(
    habit_id: str,
    log_date: Optional[date] = Query(default=None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == user.id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    target = log_date or date.today()
    existing = (
        db.query(HabitLog).filter(HabitLog.habit_id == habit.id, HabitLog.log_date == target).first()
    )
    if existing:
        existing.completed = not existing.completed
        completed = existing.completed
    else:
        db.add(HabitLog(user_id=user.id, habit_id=habit.id, log_date=target, completed=True))
        completed = True
    habit.streak_current = max(0, habit.streak_current + (1 if completed else -1))
    habit.streak_best = max(habit.streak_best, habit.streak_current)
    db.commit()
    return {"habit_id": habit.id, "log_date": str(target), "completed": completed, "streak": habit.streak_current}


# --- Finance ---
@router.get("/transactions", response_model=list[TransactionOut])
def list_transactions(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Transaction)
        .filter(Transaction.user_id == user.id)
        .order_by(Transaction.occurred_on.desc())
        .all()
    )


@router.post("/transactions", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    tx = Transaction(user_id=user.id, **payload.model_dump())
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


@router.get("/budgets", response_model=list[BudgetOut])
def list_budgets(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Budget).filter(Budget.user_id == user.id).all()


@router.post("/budgets", response_model=BudgetOut, status_code=status.HTTP_201_CREATED)
def upsert_budget(payload: BudgetCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = (
        db.query(Budget)
        .filter(Budget.user_id == user.id, Budget.category == payload.category, Budget.month == payload.month)
        .first()
    )
    if existing:
        existing.limit_amount = payload.limit_amount
        db.commit()
        db.refresh(existing)
        return existing
    budget = Budget(user_id=user.id, **payload.model_dump())
    db.add(budget)
    db.commit()
    db.refresh(budget)
    return budget


@router.get("/savings-goals", response_model=list[SavingsGoalOut])
def list_savings_goals(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(SavingsGoal).filter(SavingsGoal.user_id == user.id).all()


@router.post("/savings-goals", response_model=SavingsGoalOut, status_code=status.HTTP_201_CREATED)
def create_savings_goal(
    payload: SavingsGoalCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    goal = SavingsGoal(user_id=user.id, **payload.model_dump())
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


# --- Documents & Notes ---
@router.get("/documents", response_model=list[DocumentOut])
def list_documents(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Document).filter(Document.user_id == user.id).order_by(Document.created_at.desc()).all()


@router.post("/documents/upload", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    folder: str = "General",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    allowed = {"application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain", "text/markdown"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Unsupported file type.")
    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail="File exceeds maximum upload size.")
    storage_key = storage.build_storage_key(user.id, file.filename or "upload")
    doc = Document(
        user_id=user.id,
        title=(file.filename or "Untitled").rsplit(".", 1)[0],
        filename=file.filename or "upload",
        mime_type=file.content_type,
        size_bytes=len(content),
        storage_key=storage_key,
        folder=folder,
        tags=[],
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    record_audit_log(db, action="document.uploaded", resource_type="document", user_id=user.id, resource_id=doc.id)
    return doc


@router.get("/notes", response_model=list[NoteOut])
def list_notes(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Note).filter(Note.user_id == user.id).order_by(Note.updated_at.desc()).all()


@router.post("/notes", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    note = Note(user_id=user.id, **payload.model_dump())
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.patch("/notes/{note_id}", response_model=NoteOut)
def update_note(
    note_id: str, payload: NoteUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == user.id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(note, k, v)
    db.commit()
    db.refresh(note)
    return note


# --- LifeAI & SnapPlan ---
@router.post("/ai/chat", response_model=ChatResponse)
async def ai_chat(payload: ChatRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = None
    if payload.conversation_id:
        conv = (
            db.query(AIConversation)
            .filter(AIConversation.id == payload.conversation_id, AIConversation.user_id == user.id)
            .first()
        )
    if not conv:
        conv = AIConversation(user_id=user.id, title=payload.message[:60])
        db.add(conv)
        db.flush()

    db.add(AIMessage(user_id=user.id, conversation_id=conv.id, role="user", content=payload.message))
    reply, tool_calls = await generate_ai_reply(db, user.id, payload.message)
    db.add(
        AIMessage(
            user_id=user.id,
            conversation_id=conv.id,
            role="assistant",
            content=reply,
            tool_calls=tool_calls,
        )
    )
    db.commit()
    return ChatResponse(conversation_id=conv.id, reply=reply, tool_calls=tool_calls)


@router.post("/snapplan/extract", response_model=SnapPlanExtraction)
async def snapplan_extract(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a PNG, JPEG, or WebP image.")
    content = await file.read()
    extracted = await extract_event_from_image_bytes(
        filename=file.filename or "screenshot.png",
        content_type=file.content_type,
        size_bytes=len(content),
        image_bytes=content,
    )
    return SnapPlanExtraction(**extracted)


# --- Smart Inbox & Insights ---
@router.get("/inbox/extracted")
def list_extracted_email_events(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(ExtractedEmailEvent)
        .filter(ExtractedEmailEvent.user_id == user.id)
        .order_by(ExtractedEmailEvent.received_at.desc())
        .all()
    )
    return rows


@router.get("/insights/summary")
def insights_summary(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    total_tasks = db.query(Task).filter(Task.user_id == user.id).count()
    completed_tasks = db.query(Task).filter(Task.user_id == user.id, Task.completed.is_(True)).count()
    income = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(Transaction.user_id == user.id, Transaction.type == "income")
        .scalar()
    )
    expenses = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(Transaction.user_id == user.id, Transaction.type == "expense")
        .scalar()
    )
    return {
        "tasks_total": total_tasks,
        "tasks_completed": completed_tasks,
        "completion_rate": round((completed_tasks / total_tasks) * 100, 1) if total_tasks else 0.0,
        "total_income": float(income or 0),
        "total_expenses": float(expenses or 0),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/account/export")
def export_user_data(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """GDPR-style full personal data export."""
    record_audit_log(db, action="account.exported", resource_type="user", user_id=user.id, resource_id=user.id)
    return {
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name},
        "tasks": [t.title for t in db.query(Task).filter(Task.user_id == user.id).all()],
        "events": [e.title for e in db.query(Event).filter(Event.user_id == user.id).all()],
        "habits": [h.name for h in db.query(Habit).filter(Habit.user_id == user.id).all()],
        "notes": [n.title for n in db.query(Note).filter(Note.user_id == user.id).all()],
        "connections": [
            {"provider": c.provider, "email": c.email_address, "status": c.status}
            for c in db.query(EmailConnection).filter(EmailConnection.user_id == user.id).all()
        ],
    }
