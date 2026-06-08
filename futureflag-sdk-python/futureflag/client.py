import threading
import time
from enum import Enum

import requests

from .cache import FlagCache
from .exceptions import FutureFlagRequestError, FutureFlagCacheExpiredError


class FlagMode(str, Enum):
    LAZY_STALE = "lazy_stale"
    LAZY_WAIT = "lazy_wait"
    BACKGROUND_STALE = "background_stale"
    BACKGROUND_WAIT = "background_wait"


DEFAULT_BASE_URL = "https://flagforge.thefinscope.com/api"


class FutureFlagClient:
    def __init__(
        self,
        sdk_key: str,
        environment: str,
        base_url: str = DEFAULT_BASE_URL,
        update_mode: FlagMode = FlagMode.LAZY_STALE,
        soft_expires_at: int = 30,
        hard_expires_at: int = 60,
        timeout: int = 3,
    ):
        if not base_url:
            raise ValueError("base_url cannot be empty")
        if not sdk_key:
            raise ValueError("sdk_key cannot be empty")
        if not environment:
            raise ValueError("environment cannot be empty")

        self.base_url = base_url.rstrip("/")
        self.sdk_key = sdk_key
        self.environment = environment
        self.update_mode = update_mode
        self.timeout = timeout

        self.cache = FlagCache(
            soft_ttl_seconds=soft_expires_at,
            hard_ttl_seconds=hard_expires_at,
        )

        self._refresh_lock = threading.Lock()
        self._background_thread: threading.Thread | None = None
        self._stop_background = threading.Event()

        if self.update_mode in {
            FlagMode.BACKGROUND_STALE,
            FlagMode.BACKGROUND_WAIT,
        }:
            self._start_background_worker()

    def update(self):
        with self._refresh_lock:
            try:
                response = requests.post(
                    f"{self.base_url}/sdk/evaluate",
                    headers={"Authorization": f"Bearer {self.sdk_key}"},
                    json={"environment": self.environment},
                    timeout=self.timeout,
                )

                response.raise_for_status()
                data = response.json()

            except requests.RequestException as error:
                raise FutureFlagRequestError(f"Request failed: {error}") from error

            except ValueError as error:
                raise FutureFlagRequestError("Invalid JSON response") from error

            if "flags" not in data:
                raise FutureFlagRequestError("Response does not contain 'flags'")

            self.cache.write_data(data["flags"])

    def get_value(self, key: str, default=None):
        try:
            return self.get_value_or_raise(key=key, default=default)
        except (FutureFlagRequestError, FutureFlagCacheExpiredError):
            return default

    def get_value_or_raise(self, key: str, default=None):
        flags = self._get_flags()

        if key not in flags:
            return default

        return flags[key]

    def get_value_or_zero(self, key: str):
        return self.get_value(key=key, default=0)

    def is_enabled(self, key: str, default: bool = False) -> bool:
        value = self.get_value(key=key, default=default)
        return bool(value)

    def is_enabled_or_raise(self, key: str, default: bool = False) -> bool:
        value = self.get_value_or_raise(key=key, default=default)
        return bool(value)

    def get_all_flags(self):
        try:
            return self._get_flags()
        except (FutureFlagRequestError, FutureFlagCacheExpiredError):
            return {}

    def get_all_flags_or_raise(self):
        return self._get_flags()

    def clear_cache(self):
        self.cache.clear_data()

    def close(self):
        self._stop_background.set()

        if self._background_thread and self._background_thread.is_alive():
            self._background_thread.join(timeout=2)

    def _get_flags(self):
        if not self.cache.data():
            self.update()
            return self.cache.get_data()

        if self.cache.is_het_expired():
            raise FutureFlagCacheExpiredError("Cache hard expired")

        if not self.cache.is_set_expired():
            return self.cache.get_data()

        if self.update_mode == FlagMode.LAZY_WAIT:
            self.update()
            return self.cache.get_data()

        if self.update_mode == FlagMode.LAZY_STALE:
            try:
                self.update()
            except FutureFlagRequestError:
                pass

            return self.cache.get_data()

        if self.update_mode == FlagMode.BACKGROUND_WAIT:
            self.update()
            return self.cache.get_data()

        if self.update_mode == FlagMode.BACKGROUND_STALE:
            return self.cache.get_data()

        raise ValueError(f"Unsupported update mode: {self.update_mode}")

    def _start_background_worker(self):
        self._background_thread = threading.Thread(
            target=self._background_loop,
            daemon=True,
        )
        self._background_thread.start()

    def _background_loop(self):
        while not self._stop_background.is_set():
            try:
                if not self.cache.data() or self.cache.is_set_expired():
                    self.update()

            except FutureFlagRequestError:
                pass

            time.sleep(1)