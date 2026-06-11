import { api } from "./client";

export type ApiToken = {
  id: number;
  name: string;
  project_id: number;
  token_prefix: string;
  is_active: boolean;
  created_at: string;
  last_used_at: string | null;
};

export type CreateApiTokenRequest = {
  name: string;
};

export type CreateApiTokenResponse = ApiToken & {
  plain_token: string;
};

export type UpdateApiTokenRequest = {
  name?: string;
  is_active?: boolean;
};

export async function getApiTokens(projectId: number): Promise<ApiToken[]> {
  const response = await api.get<ApiToken[]>(`/projects/${projectId}/tokens`);
  return response.data;
}

export async function createApiToken(projectId: number, data: CreateApiTokenRequest): Promise<CreateApiTokenResponse> {
  const response = await api.post<CreateApiTokenResponse>(`/projects/${projectId}/tokens`, data);
  return response.data;
}

export async function updateApiToken(projectId: number, tokenId: number, data: UpdateApiTokenRequest): Promise<ApiToken> {
  const response = await api.patch<ApiToken>(`/projects/${projectId}/tokens/${tokenId}`, data);
  return response.data;
}

export async function deleteApiToken(projectId: number, tokenId: number): Promise<void> {
  await api.delete(`/projects/${projectId}/tokens/${tokenId}`);
}