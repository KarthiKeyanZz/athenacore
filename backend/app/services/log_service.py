from app.schemas.log_schema import LogEntryCreate
from celery import Celery
from app.core.config import settings


# Create a standalone celery client to send tasks WITHOUT importing
# the actual task module (which would drag in Groq, AI models, etc.)
_celery_client = Celery(
    "athenacore_sender",
    broker=settings.CELERY_BROKER_URL,
)


class LogService:
    @staticmethod
    def ingest_log(log: LogEntryCreate):
        log_dict = log.model_dump()

        # Send task by name — no import of tasks.py needed!
        task = _celery_client.send_task(
            "app.workers.tasks.process_log",
            args=[log_dict],
        )

        return {
            "message": "Log ingested successfully",
            "task_id": task.id,
        }
