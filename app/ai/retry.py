from pydantic_ai.exceptions import ModelHTTPError
from tenacity import retry, retry_if_exception, stop_after_attempt, wait_exponential


def is_transient_model_error(exc: BaseException) -> bool:
    """Return True for rate-limit (429) and temporary unavailability (503) errors."""
    return isinstance(exc, ModelHTTPError) and exc.status_code in {429, 503}


model_retry = retry(
    retry=retry_if_exception(is_transient_model_error),
    wait=wait_exponential(multiplier=2, min=5, max=30),
    stop=stop_after_attempt(4),
    reraise=True,
)
