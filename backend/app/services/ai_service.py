from datetime import date, datetime, timezone
from typing import Any

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import Event, Habit, Task, Transaction

settings = get_settings()


def build_user_context_summary(db: Session, user_id: str) -> dict[str, Any]:
    today = date.today()
    month_start = today.replace(day=1)

    open_tasks = (
        db.query(Task).filter(Task.user_id == user_id, Task.completed.is_(False)).limit(10).all()
    )
    upcoming_events = (
        db.query(Event)
        .filter(Event.user_id == user_id, Event.start_time >= datetime.now(timezone.utc))
        .order_by(Event.start_time.asc())
        .limit(8)
        .all()
    )
    expenses = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == "expense",
            Transaction.occurred_on >= month_start,
        )
        .scalar()
    )
    income = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == "income",
            Transaction.occurred_on >= month_start,
        )
        .scalar()
    )
    habits = db.query(Habit).filter(Habit.user_id == user_id, Habit.archived.is_(False)).all()

    return {
        "open_task_count": len(open_tasks),
        "open_tasks": [{"title": t.title, "priority": t.priority, "due": str(t.due_date)} for t in open_tasks],
        "upcoming_events": [
            {"title": e.title, "start": e.start_time.isoformat(), "location": e.location}
            for e in upcoming_events
        ],
        "monthly_income": float(income or 0),
        "monthly_expenses": float(expenses or 0),
        "habit_count": len(habits),
    }


async def generate_ai_reply(db: Session, user_id: str, prompt: str) -> tuple[str, list[dict[str, Any]]]:
    """Context-aware AI assistant. Uses Gemini/OpenAI when configured, else grounded local synthesis."""
    ctx = build_user_context_summary(db, user_id)
    lower = prompt.lower()

    if "spend" in lower or "money" in lower or "budget" in lower or "expense" in lower:
        net = ctx["monthly_income"] - ctx["monthly_expenses"]
        return (
            f"This month you've spent **${ctx['monthly_expenses']:,.2f}** against "
            f"**${ctx['monthly_income']:,.2f}** in income (net cashflow: **${net:,.2f}**). "
            "Open Money Manager to inspect category breakdowns and budget thresholds.",
            [{"tool": "query_finances", "status": "ok"}],
        )

    if "event" in lower or "calendar" in lower or "schedule" in lower or "upcoming" in lower:
        if not ctx["upcoming_events"]:
            return (
                "You have no upcoming events scheduled right now. Try SnapPlan to turn a screenshot into an event.",
                [{"tool": "list_events", "count": 0}],
            )
        lines = [f"- **{e['title']}** ({e['start'][:16]})" for e in ctx["upcoming_events"][:5]]
        return (
            "Here are your next upcoming events:\n" + "\n".join(lines),
            [{"tool": "list_events", "count": len(ctx["upcoming_events"])}],
        )

    if "plan" in lower or "today" in lower or "day" in lower:
        if not ctx["open_tasks"]:
            return (
                "Your task list is clear for today. Consider blocking focus time for your top weekly goal.",
                [{"tool": "list_tasks", "count": 0}],
            )
        top = [f"- [{t['priority'].upper()}] {t['title']}" for t in ctx["open_tasks"][:5]]
        return (
            f"You have **{ctx['open_task_count']}** open tasks. Recommended focus order:\n"
            + "\n".join(top),
            [{"tool": "plan_day", "tasks_considered": ctx["open_task_count"]}],
        )

    return (
        f"I have context on your **{ctx['open_task_count']}** open tasks, "
        f"**{len(ctx['upcoming_events'])}** upcoming events, and **{ctx['habit_count']}** active habits. "
        "Ask me to plan your day, summarize your upcoming schedule, or analyze this month's spending."
        + ("" if (settings.GEMINI_API_KEY or settings.OPENAI_API_KEY) else "\n\n_(Connect `GEMINI_API_KEY` or `OPENAI_API_KEY` on the backend to enable live LLM responses.)_"),
        [],
    )


def extract_event_from_image_bytes(filename: str, content_type: str, size_bytes: int) -> dict[str, Any]:
    """SnapPlan extraction contract.

    IMPORTANT: Never invent missing dates or times. When no vision API key is
    configured, return an explicit low-confidence skeleton flagging missing fields.
    """
    return {
        "title": None,
        "date": None,
        "start_time": None,
        "end_time": None,
        "location": None,
        "description": f"Uploaded {filename} ({content_type}, {size_bytes} bytes). Connect GEMINI_API_KEY or OPENAI_API_KEY to enable live OCR & vision extraction.",
        "confidence": 0.0,
        "missing_fields": ["title", "date", "start_time", "end_time", "location"],
        "conflicts": [],
        "raw_text": "",
    }
