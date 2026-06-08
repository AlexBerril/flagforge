from time import sleep

from futureflag import FutureFlagClient, FlagMode


client = FutureFlagClient(
    sdk_key="sdk_live_rlu-UrZJ1i3B-6BYxr5LOn38KKi4t7BqZaDlOqP_pdE",
    environment="test",
    update_mode=FlagMode.BACKGROUND_STALE,
    soft_expires_at=3,
    hard_expires_at=20,
)

while True:
    value = client.get_value("test 2", default=0)
    print("value:", value, type(value))

    if value == 2:
        print("hello")
    else:
        print("world")

    sleep(3)