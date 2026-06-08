import { api } from "./client";

export type ApiToken = {
  id: number;
  name: string;
  environment_id: number;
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

export async function getApiTokens(environmentId: number): Promise<ApiToken[]> {
  const response = await api.get<ApiToken[]>(
    `/environments/${environmentId}/tokens`,
  );

  return response.data;
}

export async function createApiToken(
  environmentId: number,
  data: CreateApiTokenRequest,
): Promise<CreateApiTokenResponse> {
  const response = await api.post<CreateApiTokenResponse>(
    `/environments/${environmentId}/tokens`,
    data,
  );

  return response.data;
}

export async function updateApiToken(
  environmentId: number,
  tokenId: number,
  data: UpdateApiTokenRequest,
): Promise<ApiToken> {
  const response = await api.patch<ApiToken>(
    `/environments/${environmentId}/tokens/${tokenId}`,
    data,
  );

  return response.data;
}

export async function deleteApiToken(
  environmentId: number,
  tokenId: number,
): Promise<void> {
  await api.delete(`/environments/${environmentId}/tokens/${tokenId}`);
}