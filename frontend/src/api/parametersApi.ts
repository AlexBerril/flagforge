import { api } from "./client";

export type ParameterValue = string | number | boolean;

export type Parameter = {
  id: number;
  key: string;
  type: string;
  value: ParameterValue;
  is_active: boolean;
  environment_id?: number;
};

export type CreateParameterRequest = {
  key: string;
  type: string;
  value: ParameterValue;
  is_active: boolean;
};

export type UpdateParameterRequest = {
  key: string;
  type: string;
  value: ParameterValue;
  is_active: boolean;
};

export async function getParameters(environmentId: number): Promise<Parameter[]> {
  const response = await api.get<Parameter[]>(
    `/environments/${environmentId}/parameters`,
  );

  return response.data;
}

export async function createParameter(
  environmentId: number,
  data: CreateParameterRequest,
): Promise<Parameter> {
  const response = await api.post<Parameter>(
    `/environments/${environmentId}/parameters`,
    data,
  );

  return response.data;
}

export async function updateParameter(
  environmentId: number,
  parameterId: number,
  data: UpdateParameterRequest,
): Promise<Parameter> {
  const response = await api.patch<Parameter>(
    `/environments/${environmentId}/parameters/${parameterId}`,
    data,
  );

  return response.data;
}

export async function deleteParameter(
  environmentId: number,
  parameterId: number,
): Promise<void> {
  await api.delete(`/environments/${environmentId}/parameters/${parameterId}`);
}