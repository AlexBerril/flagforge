const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export type ParameterValue = string | number | boolean | Record<string, unknown> | unknown[];

export type Parameter = {
  id: number;
  project_id: number;
  environment_id: number;
  key: string;
  type: string;
  value: ParameterValue;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ParameterDefinition = {
  id: number;
  project_id: number;
  key: string;
  type: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ParameterCreate = {
  key: string;
  type: string;
  value: ParameterValue;
  description?: string | null;
  is_active?: boolean;
};

export type ParameterUpdate = {
  key?: string;
  type?: string;
  description?: string | null;
  is_active?: boolean;
};

export type ParameterValueUpdate = {
  value: ParameterValue;
};

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("access_token");

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export async function getParameters(environmentId: number): Promise<Parameter[]> {
  return apiFetch<Parameter[]>(`/environments/${environmentId}/parameters`);
}

export async function createParameter(projectId: number, data: ParameterCreate): Promise<ParameterDefinition> {
  return apiFetch<ParameterDefinition>(`/projects/${projectId}/parameters`, { method: "POST", body: JSON.stringify(data) });
}

export async function updateParameter(projectId: number, parameterId: number, data: ParameterUpdate): Promise<ParameterDefinition> {
  return apiFetch<ParameterDefinition>(`/projects/${projectId}/parameters/${parameterId}`, { method: "PATCH", body: JSON.stringify(data) });
}

export async function updateParameterValue(environmentId: number, parameterId: number, data: ParameterValueUpdate): Promise<Parameter> {
  return apiFetch<Parameter>(`/environments/${environmentId}/parameters/${parameterId}/value`, { method: "PATCH", body: JSON.stringify(data) });
}

export async function deleteParameter(projectId: number, parameterId: number): Promise<void> {
  return apiFetch<void>(`/projects/${projectId}/parameters/${parameterId}`, { method: "DELETE" });
}