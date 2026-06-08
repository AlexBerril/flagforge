import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";

import { getMe } from "../api/authApi";
import type { UserResponse } from "../api/authApi";

import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../api/projectsApi";
import type { Project } from "../api/projectsApi";

import {
  createEnvironment,
  deleteEnvironment,
  getEnvironments,
  updateEnvironment,
} from "../api/environmentsApi";
import type { Environment } from "../api/environmentsApi";

import {
  createParameter,
  deleteParameter,
  getParameters,
  updateParameter,
} from "../api/parametersApi";
import type { Parameter } from "../api/parametersApi";

import {
  createApiToken,
  deleteApiToken,
  getApiTokens,
  updateApiToken,
} from "../api/apiTokensApi";
import type { ApiToken } from "../api/apiTokensApi";

import { ProjectList } from "../features/projects/ProjectList";
import { ProjectModals } from "../features/projects/ProjectModals";

import { EnvironmentCard } from "../features/environments/EnvironmentCard";
import { EnvironmentModals } from "../features/environments/EnvironmentModals";

import { ParameterModals } from "../features/parameters/ParameterModals";

import { ApiTokenModals } from "../features/apiTokens/ApiTokenModals";

type ParameterValue =
  | string
  | number
  | boolean
  | Record<string, unknown>
  | unknown[];

export function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<UserResponse | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [collapsedEnvironmentIds, setCollapsedEnvironmentIds] = useState<
    number[]
  >([]);

  const [parametersByEnvironmentId, setParametersByEnvironmentId] = useState<
    Record<number, Parameter[]>
  >({});

  const [apiTokensByEnvironmentId, setApiTokensByEnvironmentId] = useState<
    Record<number, ApiToken[]>
  >({});

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [environmentName, setEnvironmentName] = useState("");

  const [parameterEnvironmentId, setParameterEnvironmentId] = useState<
    number | null
  >(null);
  const [parameterKey, setParameterKey] = useState("");
  const [parameterType, setParameterType] = useState("boolean");
  const [parameterValue, setParameterValue] = useState("false");
  const [parameterIsActive, setParameterIsActive] = useState(true);

  const [apiTokenEnvironmentId, setApiTokenEnvironmentId] = useState<
    number | null
  >(null);
  const [apiTokenName, setApiTokenName] = useState("");
  const [createdPlainToken, setCreatedPlainToken] = useState("");

  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [deleteProjectId, setDeleteProjectId] = useState<number | null>(null);

  const [editingEnvironmentId, setEditingEnvironmentId] = useState<
    number | null
  >(null);
  const [deleteEnvironmentId, setDeleteEnvironmentId] = useState<number | null>(
    null,
  );

  const [editingParameterId, setEditingParameterId] = useState<number | null>(
    null,
  );
  const [deleteParameterId, setDeleteParameterId] = useState<number | null>(
    null,
  );

  const [editingApiTokenId, setEditingApiTokenId] = useState<number | null>(
    null,
  );
  const [deleteApiTokenId, setDeleteApiTokenId] = useState<number | null>(null);

  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] =
    useState(false);
  const [isEditProjectModalOpen, setIsEditProjectModalOpen] = useState(false);
  const [isDeleteProjectModalOpen, setIsDeleteProjectModalOpen] =
    useState(false);

  const [isCreateEnvironmentModalOpen, setIsCreateEnvironmentModalOpen] =
    useState(false);
  const [isEditEnvironmentModalOpen, setIsEditEnvironmentModalOpen] =
    useState(false);
  const [isDeleteEnvironmentModalOpen, setIsDeleteEnvironmentModalOpen] =
    useState(false);

  const [isCreateParameterModalOpen, setIsCreateParameterModalOpen] =
    useState(false);
  const [isEditParameterModalOpen, setIsEditParameterModalOpen] =
    useState(false);
  const [isDeleteParameterModalOpen, setIsDeleteParameterModalOpen] =
    useState(false);

  const [isCreateApiTokenModalOpen, setIsCreateApiTokenModalOpen] =
    useState(false);
  const [isEditApiTokenModalOpen, setIsEditApiTokenModalOpen] =
    useState(false);
  const [isDeleteApiTokenModalOpen, setIsDeleteApiTokenModalOpen] =
    useState(false);
  const [isCreatedApiTokenModalOpen, setIsCreatedApiTokenModalOpen] =
    useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  function buildParameterValue(): ParameterValue {
    if (parameterType === "number") {
      return Number(parameterValue);
    }

    if (parameterType === "boolean") {
      return parameterValue === "true";
    }

    if (parameterType === "object" || parameterType === "array") {
      return JSON.parse(parameterValue);
    }

    return parameterValue;
  }

  function validateParameterValue(): boolean {
    if (parameterType === "number" && Number.isNaN(Number(parameterValue))) {
      setError("Value должен быть числом.");
      return false;
    }

    if (parameterType !== "object" && parameterType !== "array") {
      return true;
    }

    try {
      const parsedValue = JSON.parse(parameterValue);

      if (
        parameterType === "object" &&
        (Array.isArray(parsedValue) ||
          parsedValue === null ||
          typeof parsedValue !== "object")
      ) {
        setError("Value должен быть JSON object.");
        return false;
      }

      if (parameterType === "array" && !Array.isArray(parsedValue)) {
        setError("Value должен быть JSON array.");
        return false;
      }

      return true;
    } catch {
      setError("Value должен быть валидным JSON.");
      return false;
    }
  }

  function handleParameterTypeChange(nextType: string) {
    setParameterType(nextType);

    if (nextType === "boolean") {
      setParameterValue("false");
      return;
    }

    if (nextType === "number") {
      setParameterValue("0");
      return;
    }

    if (nextType === "object") {
      setParameterValue("{\n  \n}");
      return;
    }

    if (nextType === "array") {
      setParameterValue("[\n  \n]");
      return;
    }

    setParameterValue("");
  }

  async function loadParametersForEnvironments(environmentsData: Environment[]) {
    const result: Record<number, Parameter[]> = {};

    await Promise.all(
      environmentsData.map(async (environment) => {
        try {
          result[environment.id] = await getParameters(environment.id);
        } catch (error) {
          console.error(error);
          result[environment.id] = [];
        }
      }),
    );

    setParametersByEnvironmentId(result);
  }

  async function loadApiTokensForEnvironments(environmentsData: Environment[]) {
    const result: Record<number, ApiToken[]> = {};

    await Promise.all(
      environmentsData.map(async (environment) => {
        try {
          result[environment.id] = await getApiTokens(environment.id);
        } catch (error) {
          console.error(error);
          result[environment.id] = [];
        }
      }),
    );

    setApiTokensByEnvironmentId(result);
  }

  async function loadEnvironments(projectId: number) {
    try {
      const data = await getEnvironments(projectId);

      setEnvironments(data);
      setCollapsedEnvironmentIds([]);

      await Promise.all([
        loadParametersForEnvironments(data),
        loadApiTokensForEnvironments(data),
      ]);
    } catch (error) {
      console.error(error);
      setEnvironments([]);
      setCollapsedEnvironmentIds([]);
      setParametersByEnvironmentId({});
      setApiTokensByEnvironmentId({});
    }
  }

  async function loadDashboard() {
    try {
      setError("");

      const [userData, projectsData] = await Promise.all([
        getMe(),
        getProjects(),
      ]);

      setUser(userData);
      setProjects(projectsData);

      if (projectsData.length > 0) {
        const firstProject = projectsData[0];

        setSelectedProject(firstProject);
        await loadEnvironments(firstProject.id);
      }
    } catch (error) {
      console.error(error);
      localStorage.removeItem("access_token");
      navigate("/login");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function handleSelectProject(project: Project) {
    setSelectedProject(project);
    loadEnvironments(project.id);
  }

  function toggleEnvironmentCollapse(environmentId: number) {
    setCollapsedEnvironmentIds((currentIds) => {
      if (currentIds.includes(environmentId)) {
        return currentIds.filter((id) => id !== environmentId);
      }

      return [...currentIds, environmentId];
    });
  }

  function resetProjectForm() {
    setProjectName("");
    setProjectDescription("");
    setEditingProjectId(null);
    setDeleteProjectId(null);
    setError("");
  }

  function openCreateProjectModal() {
    resetProjectForm();
    setIsCreateProjectModalOpen(true);
  }

  function closeCreateProjectModal() {
    setIsCreateProjectModalOpen(false);
    resetProjectForm();
  }

  function openEditProjectModal(project: Project) {
    setEditingProjectId(project.id);
    setProjectName(project.name);
    setProjectDescription(project.description || "");
    setError("");
    setIsEditProjectModalOpen(true);
  }

  function closeEditProjectModal() {
    setIsEditProjectModalOpen(false);
    resetProjectForm();
  }

  function openDeleteProjectModal(projectId: number) {
    setDeleteProjectId(projectId);
    setIsDeleteProjectModalOpen(true);
  }

  function closeDeleteProjectModal() {
    setDeleteProjectId(null);
    setIsDeleteProjectModalOpen(false);
  }

  function resetEnvironmentForm() {
    setEnvironmentName("");
    setEditingEnvironmentId(null);
    setDeleteEnvironmentId(null);
    setError("");
  }

  function openCreateEnvironmentModal() {
    resetEnvironmentForm();
    setIsCreateEnvironmentModalOpen(true);
  }

  function closeCreateEnvironmentModal() {
    setIsCreateEnvironmentModalOpen(false);
    resetEnvironmentForm();
  }

  function openEditEnvironmentModal(environment: Environment) {
    setEditingEnvironmentId(environment.id);
    setEnvironmentName(environment.name);
    setError("");
    setIsEditEnvironmentModalOpen(true);
  }

  function closeEditEnvironmentModal() {
    setIsEditEnvironmentModalOpen(false);
    resetEnvironmentForm();
  }

  function openDeleteEnvironmentModal(environmentId: number) {
    setDeleteEnvironmentId(environmentId);
    setIsDeleteEnvironmentModalOpen(true);
  }

  function closeDeleteEnvironmentModal() {
    setDeleteEnvironmentId(null);
    setIsDeleteEnvironmentModalOpen(false);
  }

  function resetParameterForm() {
    setParameterEnvironmentId(null);
    setEditingParameterId(null);
    setDeleteParameterId(null);

    setParameterKey("");
    setParameterType("boolean");
    setParameterValue("false");
    setParameterIsActive(true);

    setError("");
  }

  function openCreateParameterModal(environmentId: number) {
    resetParameterForm();
    setParameterEnvironmentId(environmentId);
    setIsCreateParameterModalOpen(true);
  }

  function closeCreateParameterModal() {
    setIsCreateParameterModalOpen(false);
    resetParameterForm();
  }

  function openEditParameterModal(environmentId: number, parameter: Parameter) {
    setParameterEnvironmentId(environmentId);
    setEditingParameterId(parameter.id);

    setParameterKey(parameter.key);
    setParameterType(parameter.type);

    if (parameter.type === "object" || parameter.type === "array") {
      setParameterValue(JSON.stringify(parameter.value, null, 2));
    } else {
      setParameterValue(String(parameter.value));
    }

    setParameterIsActive(parameter.is_active);

    setError("");
    setIsEditParameterModalOpen(true);
  }

  function closeEditParameterModal() {
    setIsEditParameterModalOpen(false);
    resetParameterForm();
  }

  function openDeleteParameterModal(environmentId: number, parameterId: number) {
    setParameterEnvironmentId(environmentId);
    setDeleteParameterId(parameterId);
    setIsDeleteParameterModalOpen(true);
  }

  function closeDeleteParameterModal() {
    setIsDeleteParameterModalOpen(false);
    resetParameterForm();
  }

  async function handleToggleParameter(
    environmentId: number,
    parameter: Parameter,
  ) {
    try {
      setError("");
      setIsSaving(true);

      const updatedParameter = await updateParameter(environmentId, parameter.id, {
        is_active: !parameter.is_active,
      });

      setParametersByEnvironmentId((current) => ({
        ...current,
        [environmentId]: (current[environmentId] || []).map(
          (currentParameter) =>
            currentParameter.id === parameter.id
              ? updatedParameter
              : currentParameter,
        ),
      }));
    } catch (error) {
      console.error(error);
      setError("Не удалось изменить статус parameter.");
    } finally {
      setIsSaving(false);
    }
  }

  function resetApiTokenForm() {
    setApiTokenEnvironmentId(null);
    setApiTokenName("");
    setEditingApiTokenId(null);
    setDeleteApiTokenId(null);
    setError("");
  }

  function openCreateApiTokenModal(environmentId: number) {
    resetApiTokenForm();
    setApiTokenEnvironmentId(environmentId);
    setIsCreateApiTokenModalOpen(true);
  }

  function closeCreateApiTokenModal() {
    setIsCreateApiTokenModalOpen(false);
    resetApiTokenForm();
  }

  function openEditApiTokenModal(environmentId: number, token: ApiToken) {
    setApiTokenEnvironmentId(environmentId);
    setEditingApiTokenId(token.id);
    setApiTokenName(token.name);
    setError("");
    setIsEditApiTokenModalOpen(true);
  }

  function closeEditApiTokenModal() {
    setIsEditApiTokenModalOpen(false);
    resetApiTokenForm();
  }

  function openDeleteApiTokenModal(environmentId: number, tokenId: number) {
    setApiTokenEnvironmentId(environmentId);
    setDeleteApiTokenId(tokenId);
    setIsDeleteApiTokenModalOpen(true);
  }

  function closeDeleteApiTokenModal() {
    setIsDeleteApiTokenModalOpen(false);
    resetApiTokenForm();
  }

  function closeCreatedApiTokenModal() {
    setIsCreatedApiTokenModalOpen(false);
    setCreatedPlainToken("");
  }

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!projectName.trim()) {
      setError("Название проекта обязательно.");
      return;
    }

    try {
      setError("");
      setIsSaving(true);

      const newProject = await createProject({
        name: projectName,
        description: projectDescription,
      });

      setProjects((currentProjects) => [newProject, ...currentProjects]);
      setSelectedProject(newProject);
      setEnvironments([]);
      setCollapsedEnvironmentIds([]);
      setParametersByEnvironmentId({});
      setApiTokensByEnvironmentId({});

      closeCreateProjectModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось создать проект.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleEditProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingProjectId) {
      return;
    }

    if (!projectName.trim()) {
      setError("Название проекта обязательно.");
      return;
    }

    try {
      setError("");
      setIsSaving(true);

      const updatedProject = await updateProject(editingProjectId, {
        name: projectName,
        description: projectDescription,
      });

      setProjects((currentProjects) =>
        currentProjects.map((project) =>
          project.id === editingProjectId ? updatedProject : project,
        ),
      );

      if (selectedProject?.id === editingProjectId) {
        setSelectedProject(updatedProject);
      }

      closeEditProjectModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось обновить проект.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProject() {
    if (!deleteProjectId) {
      return;
    }

    try {
      setIsSaving(true);

      await deleteProject(deleteProjectId);

      const updatedProjects = projects.filter(
        (project) => project.id !== deleteProjectId,
      );

      setProjects(updatedProjects);

      if (selectedProject?.id === deleteProjectId) {
        const nextProject = updatedProjects.length > 0 ? updatedProjects[0] : null;

        setSelectedProject(nextProject);

        if (nextProject) {
          await loadEnvironments(nextProject.id);
        } else {
          setEnvironments([]);
          setCollapsedEnvironmentIds([]);
          setParametersByEnvironmentId({});
          setApiTokensByEnvironmentId({});
        }
      }

      closeDeleteProjectModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось удалить проект.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreateEnvironment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedProject) {
      return;
    }

    if (!environmentName.trim()) {
      setError("Название environment обязательно.");
      return;
    }

    try {
      setError("");
      setIsSaving(true);

      const newEnvironment = await createEnvironment(selectedProject.id, {
        name: environmentName,
      });

      setEnvironments((currentEnvironments) => [
        ...currentEnvironments,
        newEnvironment,
      ]);

      setParametersByEnvironmentId((current) => ({
        ...current,
        [newEnvironment.id]: [],
      }));

      setApiTokensByEnvironmentId((current) => ({
        ...current,
        [newEnvironment.id]: [],
      }));

      closeCreateEnvironmentModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось создать environment.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleEditEnvironment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedProject || !editingEnvironmentId) {
      return;
    }

    if (!environmentName.trim()) {
      setError("Название environment обязательно.");
      return;
    }

    try {
      setError("");
      setIsSaving(true);

      const updatedEnvironment = await updateEnvironment(
        selectedProject.id,
        editingEnvironmentId,
        {
          name: environmentName,
        },
      );

      setEnvironments((currentEnvironments) =>
        currentEnvironments.map((environment) =>
          environment.id === editingEnvironmentId
            ? updatedEnvironment
            : environment,
        ),
      );

      closeEditEnvironmentModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось обновить environment.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteEnvironment() {
    if (!selectedProject || !deleteEnvironmentId) {
      return;
    }

    const environmentIdToDelete = deleteEnvironmentId;

    try {
      setIsSaving(true);

      await deleteEnvironment(selectedProject.id, environmentIdToDelete);

      setEnvironments((currentEnvironments) =>
        currentEnvironments.filter(
          (environment) => environment.id !== environmentIdToDelete,
        ),
      );

      setCollapsedEnvironmentIds((currentIds) =>
        currentIds.filter((id) => id !== environmentIdToDelete),
      );

      setParametersByEnvironmentId((current) => {
        const next = { ...current };
        delete next[environmentIdToDelete];
        return next;
      });

      setApiTokensByEnvironmentId((current) => {
        const next = { ...current };
        delete next[environmentIdToDelete];
        return next;
      });

      closeDeleteEnvironmentModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось удалить environment.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreateParameter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!parameterEnvironmentId) {
      return;
    }

    if (!parameterKey.trim()) {
      setError("Key обязателен.");
      return;
    }

    if (!validateParameterValue()) {
      return;
    }

    const targetEnvironmentId = parameterEnvironmentId;

    try {
      setError("");
      setIsSaving(true);

      const newParameter = await createParameter(targetEnvironmentId, {
        key: parameterKey,
        type: parameterType,
        value: buildParameterValue(),
        is_active: parameterIsActive,
      });

      setParametersByEnvironmentId((current) => ({
        ...current,
        [targetEnvironmentId]: [
          ...(current[targetEnvironmentId] || []),
          newParameter,
        ],
      }));

      closeCreateParameterModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось создать parameter.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleEditParameter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!parameterEnvironmentId || !editingParameterId) {
      return;
    }

    if (!parameterKey.trim()) {
      setError("Key обязателен.");
      return;
    }

    if (!validateParameterValue()) {
      return;
    }

    const targetEnvironmentId = parameterEnvironmentId;
    const targetParameterId = editingParameterId;

    try {
      setError("");
      setIsSaving(true);

      const updatedParameter = await updateParameter(
        targetEnvironmentId,
        targetParameterId,
        {
          key: parameterKey,
          type: parameterType,
          value: buildParameterValue(),
          is_active: parameterIsActive,
        },
      );

      setParametersByEnvironmentId((current) => ({
        ...current,
        [targetEnvironmentId]: (current[targetEnvironmentId] || []).map(
          (parameter) =>
            parameter.id === targetParameterId ? updatedParameter : parameter,
        ),
      }));

      closeEditParameterModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось обновить parameter.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteParameter() {
    if (!parameterEnvironmentId || !deleteParameterId) {
      return;
    }

    const targetEnvironmentId = parameterEnvironmentId;
    const targetParameterId = deleteParameterId;

    try {
      setIsSaving(true);

      await deleteParameter(targetEnvironmentId, targetParameterId);

      setParametersByEnvironmentId((current) => ({
        ...current,
        [targetEnvironmentId]: (current[targetEnvironmentId] || []).filter(
          (parameter) => parameter.id !== targetParameterId,
        ),
      }));

      closeDeleteParameterModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось удалить parameter.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreateApiToken(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!apiTokenEnvironmentId) {
      return;
    }

    if (!apiTokenName.trim()) {
      setError("Название API token обязательно.");
      return;
    }

    const targetEnvironmentId = apiTokenEnvironmentId;

    try {
      setError("");
      setIsSaving(true);

      const newToken = await createApiToken(targetEnvironmentId, {
        name: apiTokenName,
      });

      setApiTokensByEnvironmentId((current) => ({
        ...current,
        [targetEnvironmentId]: [
          ...(current[targetEnvironmentId] || []),
          newToken,
        ],
      }));

      setCreatedPlainToken(newToken.plain_token);
      setIsCreateApiTokenModalOpen(false);
      resetApiTokenForm();
      setIsCreatedApiTokenModalOpen(true);
    } catch (error) {
      console.error(error);
      setError("Не удалось создать API token.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleEditApiToken(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!apiTokenEnvironmentId || !editingApiTokenId) {
      return;
    }

    if (!apiTokenName.trim()) {
      setError("Название API token обязательно.");
      return;
    }

    const targetEnvironmentId = apiTokenEnvironmentId;
    const targetTokenId = editingApiTokenId;

    try {
      setError("");
      setIsSaving(true);

      const updatedToken = await updateApiToken(
        targetEnvironmentId,
        targetTokenId,
        {
          name: apiTokenName,
        },
      );

      setApiTokensByEnvironmentId((current) => ({
        ...current,
        [targetEnvironmentId]: (current[targetEnvironmentId] || []).map(
          (token) => (token.id === targetTokenId ? updatedToken : token),
        ),
      }));

      closeEditApiTokenModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось обновить API token.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleApiToken(environmentId: number, token: ApiToken) {
    try {
      setError("");
      setIsSaving(true);

      const updatedToken = await updateApiToken(environmentId, token.id, {
        is_active: !token.is_active,
      });

      setApiTokensByEnvironmentId((current) => ({
        ...current,
        [environmentId]: (current[environmentId] || []).map((currentToken) =>
          currentToken.id === token.id ? updatedToken : currentToken,
        ),
      }));
    } catch (error) {
      console.error(error);
      setError("Не удалось изменить статус API token.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteApiToken() {
    if (!apiTokenEnvironmentId || !deleteApiTokenId) {
      return;
    }

    const targetEnvironmentId = apiTokenEnvironmentId;
    const targetTokenId = deleteApiTokenId;

    try {
      setIsSaving(true);

      await deleteApiToken(targetEnvironmentId, targetTokenId);

      setApiTokensByEnvironmentId((current) => ({
        ...current,
        [targetEnvironmentId]: (current[targetEnvironmentId] || []).filter(
          (token) => token.id !== targetTokenId,
        ),
      }));

      closeDeleteApiTokenModal();
    } catch (error) {
      console.error(error);
      setError("Не удалось удалить API token.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("access_token");
    navigate("/login");
  }

  if (isLoading) {
    return (
      <div className="retro-desktop">
        <section className="retro-window centered-window">
          <div className="retro-title-bar">
                  <button
                    type="button"
                    className="retro-title-home"
                    onClick={() => navigate("/")}
                  >
                    Futureflagt
                  </button>
                  <div className="retro-window-buttons">
              <button type="button">_</button>
              <button type="button">□</button>
              <button type="button">×</button>
            </div>
          </div>

          <div className="retro-window-body">
            <p>Loading...</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="retro-desktop">
      <section className="retro-window centered-window">
        <div className="retro-title-bar">
              <button
                type="button"
                className="retro-title-home"
                onClick={() => navigate("/")}
              >
                Futureflagt
              </button>

              <div className="retro-window-buttons">
            <button type="button">_</button>
            <button type="button">□</button>
            <button type="button">×</button>
          </div>
        </div>

        <div className="retro-menu-bar">
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Help</span>
        </div>

        <div className="retro-top-panel">
          <span className="retro-username">{user?.email}</span>

          <button type="button" className="retro-button" onClick={handleLogout}>
            LOGOUT
          </button>
        </div>

        <div className="retro-window-body">
          <ProjectList
            projects={projects}
            selectedProject={selectedProject}
            error={error}
            onSelectProject={handleSelectProject}
            onCreateProject={openCreateProjectModal}
            onEditProject={openEditProjectModal}
            onDeleteProject={openDeleteProjectModal}
          />

          {selectedProject && (
            <div className="retro-section">
              <div className="selected-project-title-row">
                <h2>{selectedProject.name}</h2>

                {selectedProject.description && (
                  <p>{selectedProject.description}</p>
                )}
              </div>

              {environments.length === 0 ? (
                <p>No environments yet.</p>
              ) : (
                environments.map((environment) => (
                  <EnvironmentCard
                    key={environment.id}
                    environment={environment}
                    parameters={parametersByEnvironmentId[environment.id] || []}
                    apiTokens={apiTokensByEnvironmentId[environment.id] || []}
                    isCollapsed={collapsedEnvironmentIds.includes(environment.id)}
                    onToggleCollapse={toggleEnvironmentCollapse}
                    onEditEnvironment={openEditEnvironmentModal}
                    onDeleteEnvironment={openDeleteEnvironmentModal}
                    onAddParameter={openCreateParameterModal}
                    onEditParameter={openEditParameterModal}
                    onToggleParameter={handleToggleParameter}
                    onDeleteParameter={openDeleteParameterModal}
                    onAddApiToken={openCreateApiTokenModal}
                    onEditApiToken={openEditApiTokenModal}
                    onToggleApiToken={handleToggleApiToken}
                    onDeleteApiToken={openDeleteApiTokenModal}
                  />
                ))
              )}

              <button
                type="button"
                className="retro-add-button big"
                onClick={openCreateEnvironmentModal}
              >
                [+]
              </button>
            </div>
          )}
        </div>
      </section>

      <ProjectModals
        isCreateOpen={isCreateProjectModalOpen}
        isEditOpen={isEditProjectModalOpen}
        isDeleteOpen={isDeleteProjectModalOpen}
        projectName={projectName}
        projectDescription={projectDescription}
        error={error}
        isSaving={isSaving}
        onProjectNameChange={setProjectName}
        onProjectDescriptionChange={setProjectDescription}
        onCreateSubmit={handleCreateProject}
        onEditSubmit={handleEditProject}
        onDeleteConfirm={handleDeleteProject}
        onCloseCreate={closeCreateProjectModal}
        onCloseEdit={closeEditProjectModal}
        onCloseDelete={closeDeleteProjectModal}
      />

      <EnvironmentModals
        isCreateOpen={isCreateEnvironmentModalOpen}
        isEditOpen={isEditEnvironmentModalOpen}
        isDeleteOpen={isDeleteEnvironmentModalOpen}
        environmentName={environmentName}
        error={error}
        isSaving={isSaving}
        onEnvironmentNameChange={setEnvironmentName}
        onCreateSubmit={handleCreateEnvironment}
        onEditSubmit={handleEditEnvironment}
        onDeleteConfirm={handleDeleteEnvironment}
        onCloseCreate={closeCreateEnvironmentModal}
        onCloseEdit={closeEditEnvironmentModal}
        onCloseDelete={closeDeleteEnvironmentModal}
      />

      <ParameterModals
        isCreateOpen={isCreateParameterModalOpen}
        isEditOpen={isEditParameterModalOpen}
        isDeleteOpen={isDeleteParameterModalOpen}
        parameterKey={parameterKey}
        parameterType={parameterType}
        parameterValue={parameterValue}
        error={error}
        isSaving={isSaving}
        onParameterKeyChange={setParameterKey}
        onParameterTypeChange={handleParameterTypeChange}
        onParameterValueChange={setParameterValue}
        onCreateSubmit={handleCreateParameter}
        onEditSubmit={handleEditParameter}
        onDeleteConfirm={handleDeleteParameter}
        onCloseCreate={closeCreateParameterModal}
        onCloseEdit={closeEditParameterModal}
        onCloseDelete={closeDeleteParameterModal}
      />

      <ApiTokenModals
        isCreateOpen={isCreateApiTokenModalOpen}
        isEditOpen={isEditApiTokenModalOpen}
        isDeleteOpen={isDeleteApiTokenModalOpen}
        isCreatedOpen={isCreatedApiTokenModalOpen}
        apiTokenName={apiTokenName}
        createdPlainToken={createdPlainToken}
        error={error}
        isSaving={isSaving}
        onApiTokenNameChange={setApiTokenName}
        onCreateSubmit={handleCreateApiToken}
        onEditSubmit={handleEditApiToken}
        onDeleteConfirm={handleDeleteApiToken}
        onCloseCreate={closeCreateApiTokenModal}
        onCloseEdit={closeEditApiTokenModal}
        onCloseDelete={closeDeleteApiTokenModal}
        onCloseCreated={closeCreatedApiTokenModal}
      />
    </div>
  );
}