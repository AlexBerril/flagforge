from sqladmin import Admin, ModelView
from sqladmin.authentication import AuthenticationBackend
from starlette.requests import Request
import os

from app.database import engine
from models import User, Project, Environment, Parameter


ADMIN_USERNAME = os.getenv("ADMIN_USERNAME")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")


class AdminAuth(AuthenticationBackend):
    def __init__(self, secret_key: str):
        super().__init__(secret_key)

    async def login(self, request: Request) -> bool:
        form = await request.form()

        username = form.get("username")
        password = form.get("password")

        if (
            username == ADMIN_USERNAME
            and password == ADMIN_PASSWORD
        ):
            request.session.update(
                {"admin_logged_in": True}
            )
            return True

        return False

    async def logout(self, request: Request) -> bool:
        request.session.clear()
        return True

    async def authenticate(self, request: Request) -> bool:
        return request.session.get("admin_logged_in") is True


class UserAdmin(ModelView, model=User):
    column_list = [User.id, User.email]


class ProjectAdmin(ModelView, model=Project):
    column_list = [
        Project.id,
        Project.name,
        Project.user_id,
    ]


class EnvironmentAdmin(ModelView, model=Environment):
    column_list = [
        Environment.id,
        Environment.name,
        Environment.project_id,
    ]


class ParameterAdmin(ModelView, model=Parameter):
    column_list = [
        Parameter.id,
        Parameter.key,
        Parameter.value,
        Parameter.environment_id,
    ]


def setup_admin(app):
    authentication_backend = AdminAuth(
        secret_key="CHANGE_ME_SECRET_KEY"
    )

    admin = Admin(
        app,
        engine,
        authentication_backend=authentication_backend,
    )

    admin.add_view(UserAdmin)
    admin.add_view(ProjectAdmin)
    admin.add_view(EnvironmentAdmin)
    admin.add_view(ParameterAdmin)