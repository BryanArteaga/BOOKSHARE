import { apiFetch } from "./client";

export async function loginRequest(email: string, password: string) {
  return apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerRequest(data: {
  email: string;
  password: string;
  nombre: string;
  apellido: string;
  universidad: string;
  carrera: string;
}) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function forgotPasswordRequest(email: string) {
  return apiFetch("/api/auth/cambiar-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPasswordRequest(token: string, newPassword: string) {
  return apiFetch("/api/auth/actualizar-password", {
    method: "POST",
    body: JSON.stringify({ token, newPassword }),
  });
}

export async function actualizarEmail(token: string, newEmail: string) {
  return apiFetch("/api/auth/actualizar-email", {
    method: "POST",
    body: JSON.stringify({ token, newEmail }),
  });
}
