# FutureFlag SDK

Клиентская библиотека для работы с feature flags и параметрами.
FutureFlag состоит из двух компонентов:

* Python SDK
* backend сервер-хранилище

SDK используется внутри приложений и позволяет получать параметры с сервера, хранить их локально и обновлять без перезапуска приложения.
Сервер хранит параметры, окружения и SDK токены, а SDK библиотека отвечает за получение данных, кеширование и обработку ошибок.

## Типы параметров

Поддерживаются следующие типы:

* Integer
* Float
* String
* Boolean
* List
* Map

Со стороны backend ответы возвращаются в формате JSON.

## Работа SDK

SDK отправляет HTTP запросы к backend серверу и получает набор параметров для выбранного окружения.
Аутентификация выполняется через SDK токен, который передается в HTTP заголовках.
После получения данные сохраняются в локальном кеше.
Приложение продолжает работать с кешем даже при временной недоступности backend.

## Soft expired time и Hard expired time

В SDK используются два времени жизни кеша:

* Soft expired time
* Hard expired time

Soft expired time определяет момент, после которого параметры считаются устаревшими.
Hard expired time определяет момент, после которого кеш больше нельзя использовать.
Пока не истек Soft expired time, SDK использует локальные данные без дополнительных запросов.
После истечения Soft expired time поведение зависит от режима работы SDK.
После истечения Hard expired time библиотека выбрасывает исключение.

## Режимы работы

### LAZY_WAIT

SDK проверяет актуальность данных только в момент запроса параметра.
Если Soft expired time истек, SDK делает запрос к backend и ожидает получения свежих данных.
При ошибке запроса возвращается исключение.

### LAZY_STALE

SDK проверяет актуальность данных только при запросе параметра.
Если Soft expired time истек, SDK пытается получить новые данные.
Если backend временно недоступен, SDK продолжает использовать старый кеш до истечения Hard expired time.

### BACKGROUND_WAIT

SDK запускает отдельный поток, который следит за временем жизни кеша и обновляет данные в фоне.
Если кеш устарел, SDK дожидается получения новых данных и только после этого возвращает значения.

### BACKGROUND_STALE

SDK обновляет данные в отдельном потоке.
Если backend временно недоступен, продолжают использоваться старые данные до истечения Hard expired time.

## Установка

```bash
pip install futureflag
```

Для локальной разработки:

```bash
pip install -e .
```

## Пример использования

```python
from futureflag import FutureFlagClient

client = FutureFlagClient(
    sdk_key="sdk_live_xxx",
    environment="production",
)
if client.is_enabled("new_ui"):
    print("enabled")
value = client.get_value("button_color", default="blue")
```

## Пример с настройкой кеша

```python
from futureflag import FutureFlagClient, FlagMode

client = FutureFlagClient(
    sdk_key="sdk_live_xxx",
    environment="production",
    update_mode=FlagMode.LAZY_STALE,
    soft_expires_at=30,
    hard_expires_at=300,
)
```

## Методы

```python
client.get_value("key")
client.get_value("key", default=123)

client.is_enabled("flag")

client.get_all_flags()

client.clear_cache()

client.close()
```

## Обработка ошибок

SDK может выбрасывать исключения:

* FutureFlagRequestError
* FutureFlagCacheExpiredError

Для приложений, которым не требуется ручная обработка ошибок, доступны безопасные методы с fallback значениями.

## Backend endpoint

SDK использует endpoint:

```text
POST /sdk/evaluate
```

Backend возвращает JSON со всеми параметрами окружения.

## Поддерживаемые версии Python

* Python 3.10+
