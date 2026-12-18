from celery import Celery

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery(
    "lifeos_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)
celery_app.conf.task_serializer = "json"
celery_app.conf.result_serializer = "json"
celery_app.conf.accept_content = ["json"]
celery_app.conf.timezone = "UTC"


@celery_app.task(name="lifeos.sync_gmail_events")
def sync_gmail_events(user_id: str, connection_id: str) -> dict:
    """Async Gmail event extraction task (enqueued on user sync or beat schedule)."""
    return {"status": "queued", "user_id": user_id, "connection_id": connection_id}


@celery_app.task(name="lifeos.dispatch_due_reminders")
def dispatch_due_reminders() -> dict:
    """Periodic task to push due reminders via email/push channels."""
    return {"status": "ok"}
