from contextlib import asynccontextmanager
import logging
import threading

from fastapi import FastAPI

from app.config import settings
from app.poller import poll_once

logger = logging.getLogger(__name__)


def _run_poller(stop_event: threading.Event) -> None:
    logger.info("Poller started (interval=%ss)", settings.poll_interval_seconds)
    while not stop_event.is_set():
        try:
            count = poll_once()
            if count:
                logger.info("Handled %s new messages", count)
        except Exception:
            logger.exception("Poll failed")
        stop_event.wait(settings.poll_interval_seconds)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    stop_event = threading.Event()
    thread = threading.Thread(target=_run_poller, args=(stop_event,), daemon=True)
    thread.start()
    try:
        yield
    finally:
        stop_event.set()
        thread.join(timeout=5)


app = FastAPI(title="AI customer support", lifespan=lifespan)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
