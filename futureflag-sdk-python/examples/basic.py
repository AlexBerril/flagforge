from time import sleep

from futureflag import FutureFlagClient, FlagMode


client = FutureFlagClient(
    sdk_key="sdk_live_RUBOBoO_uy4oqZPShPKmS1zA0c-kU-C9LXzulHQiMlQ",
    environment="test",
    update_mode=FlagMode.BACKGROUND_STALE,
    soft_expires_at=3,
    hard_expires_at=20,
)

while True:
    value = client.get_value("test 2", default=0)

    if value == 2:
        print("hello")
    else:
        print("world")

    sleep(3)