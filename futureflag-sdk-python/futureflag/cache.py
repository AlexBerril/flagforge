import threading
import time
from typing import Any

class FlagCache:
    def __init__(self, soft_ttl_seconds: int = 30, hard_ttl_seconds: int = 60):
        if soft_ttl_seconds >= hard_ttl_seconds:
            raise ValueError("soft_ttl_seconds must be less than hard_ttl_seconds")
        self.soft_ttl_seconds = soft_ttl_seconds
        self.hard_ttl_seconds = hard_ttl_seconds
        self._data : dict[str, Any] = {}
        self._fetched_at: float | None = None
        self._soft_expires_at: float | None = None
        self._hard_expires_at: float | None = None

     #Проверить, если ли флаги
    def data(self) -> bool:
        return bool(self._data)

    #Жив первый таймер?
    def is_set_expired(self) -> bool:
        if  self._soft_expires_at is None:
            return True
        return time.time() > self._soft_expires_at

    #Жив второй?
    def is_het_expired(self) -> bool:
        if self._hard_expires_at is None:
            return True
        return time.time() > self._hard_expires_at

    # получить данные
    def get_data(self) -> dict[str, Any]:
        return self._data

    # запись данных
    def write_data(self, data: dict[str, Any]) -> None:
        now = time.time()
        self._data = data
        self._fetched_at = now
        self._soft_expires_at = now + self.soft_ttl_seconds
        self._hard_expires_at = now + self.hard_ttl_seconds

    #Все очистить
    def clear_data(self) -> None:
        self._data = {}
        self._fetched_at = None
        self._soft_expires_at = None
        self._hard_expires_at = None