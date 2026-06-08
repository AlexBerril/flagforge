import { api } from "./client";

export type RegisterRequest = {
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type TokenResponse = {
  access_token: string;
  token_type?: string;
};

export type UserResponse = {
  id: number;
  email: string;
};

export async function registerUser(data: RegisterRequest): Promise<UserResponse> {
  const response = await api.post<UserResponse>("/auth/register", data);
  return response.data;
}

export async function loginUser(data: LoginRequest): Promise<TokenResponse> {
  const body = new URLSearchParams();

  body.append("username", data.email);
  body.append("password", data.password);

  const response = await api.post<TokenResponse>(
    "/auth/login",
    body,
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    },
  );

  return response.data;
}

export async function getMe(): Promise<UserResponse> {
  const response = await api.get<UserResponse>("/auth/me");
  return response.data;
}

export async function verifyEmail(token: string): Promise<void> {
  await api.get("/auth/verify-email", {
    params: {
      token,
    },
  });
}

export async function forgotPassword(email: string): Promise<void> {
  await api.post("/auth/forgot-password", {
    email,
  });
}

export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<void> {
  await api.post("/auth/reset-password", {
    token,
    new_password: newPassword,
  });
}