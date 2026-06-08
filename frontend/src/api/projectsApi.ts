import { api } from "./client";

export type Project = {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateProjectRequest = {
  name: string;
  description?: string | null;
};

export type UpdateProjectRequest = {
  name?: string | null;
  description?: string | null;
};

export async function getProjects(): Promise<Project[]> {
  const response = await api.get<Project[]>("/projects");

  return response.data;
}

export async function createProject(
  data: CreateProjectRequest,
): Promise<Project> {
  const response = await api.post<Project>("/projects", data);

  return response.data;
}

export async function updateProject(
  projectId: number,
  data: UpdateProjectRequest,
): Promise<Project> {
  const response = await api.patch<Project>(`/projects/${projectId}`, data);

  return response.data;
}

export async function deleteProject(projectId: number): Promise<void> {
  await api.delete(`/projects/${projectId}`);
}