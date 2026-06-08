import { Link } from "react-router";
import { useNavigate } from "react-router";



export function LandingPage() {
    const navigate = useNavigate();
    const accessToken = localStorage.getItem("access_token");
  return (
    <div className="page">
      <section className="landing-hero">
        <h1>FlagForge</h1>

        <p>
          Сервис для управления feature flags и параметрами приложения.
        </p>

        <p>
          FlagForge состоит из backend сервера-хранилища и клиентской SDK
          библиотеки. Сервер хранит проекты, окружения, параметры и SDK токены.
          SDK получает значения по HTTP, кеширует их локально и позволяет
          приложению продолжать работу при временной недоступности backend.
        </p>

        <div className="actions">
          {accessToken ? (
            <button
              type="button"
              className="retro-button"
              onClick={() => navigate("/dashboard")}
            >
              Продолжить
            </button>
          ) : (
            <>
              <Link className="retro-button-link" to="/login">
                Войти
              </Link>

              <Link className="retro-button-link" to="/register">
                Регистрация
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="landing-panel">
        <h2>Типы параметров</h2>

        <ul>
          <li>Integer</li>
          <li>Float</li>
          <li>String</li>
          <li>Boolean</li>
          <li>List</li>
          <li>Map</li>
        </ul>

        <p>
          Ответы backend возвращаются в формате JSON. SDK запрашивает параметры
          для выбранного окружения и передает SDK токен в HTTP заголовках.
        </p>
      </section>

      <section className="landing-panel">
        <h2>Кеширование</h2>

        <p>
          В SDK используются два времени жизни кеша: Soft expired time и Hard
          expired time.
        </p>

        <p>
          До истечения Soft expired time параметры считаются актуальными. После
          его истечения поведение зависит от режима работы SDK. После истечения
          Hard expired time кеш больше нельзя использовать.
        </p>
      </section>

      <section className="landing-panel">
        <h2>Режимы работы SDK</h2>

        <ul>
          <li>LAZY_WAIT: обновление при запросе с ожиданием свежих данных</li>
          <li>LAZY_STALE: обновление при запросе с использованием старого кеша при ошибке</li>
          <li>BACKGROUND_WAIT: фоновое обновление с ожиданием свежих данных</li>
          <li>BACKGROUND_STALE: фоновое обновление с использованием старого кеша при ошибке</li>
        </ul>
      </section>

      <section className="landing-panel">
        <h2>Установка</h2>

        <pre>{`pip install futureflag`}</pre>

        <p>Для локальной разработки:</p>

        <pre>{`pip install -e .`}</pre>
      </section>

      <section className="landing-panel">
        <h2>Пример</h2>

        <pre>
{`from futureflag import FutureFlagClient, FlagMode

client = FutureFlagClient(
    sdk_key="sdk_live_xxx",
    environment="production",
    update_mode=FlagMode.LAZY_STALE,
)

if client.is_enabled("new_ui"):
    print("enabled")

value = client.get_value("button_color", default="blue")`}
        </pre>
      </section>
    </div>
  );
}