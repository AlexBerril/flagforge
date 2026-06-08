import { api } from "./client";

export type Environment = {
  id: number;
  name: string;
  project_id: number;
};

export type CreateEnvironmentRequest = {
  name: string;
};

export type UpdateEnvironmentRequest = {
  name: string;
};

export async function getEnvironments(projectId: number): Promise<Environment[]> {
  const response = await api.get<Environment[]>(
    `/projects/${projectId}/environments`,
  );

  return response.data;
}

export async function createEnvironment(
  projectId: number,
  data: CreateEnvironmentRequest,
): Promise<Environment> {
  const response = await api.post<Environment>(
    `/projects/${projectId}/environments`,
    data,
  );

  return response.data;
}

export async function updateEnvironment(
  projectId: number,
  environmentId: number,
  data: UpdateEnvironmentRequest,
): Promise<Environment> {
  const response = await api.patch<Environment>(
    `/projects/${projectId}/environments/${environmentId}`,
    data,
  );

  return response.data;
}

export async function deleteEnvironment(
  projectId: number,
  environmentId: number,
): Promise<void> {
  await api.delete(`/projects/${projectId}/environments/${environmentId}`);
}