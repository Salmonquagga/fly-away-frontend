import axios, { type AxiosError } from 'axios';

// En desarrollo usamos /api para que Vite haga proxy al backend y evitar CORS.
// Si despliegas el frontend, puedes definir VITE_API_BASE_URL con la URL pública del backend.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

function translateBackendMessage(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes('username already exists')) {
    return 'Este correo ya está registrado. Inicia sesión o usa otro correo.';
  }

  if (normalized.includes('password has no alphanumeric characters')) {
    return 'La contraseña debe tener al menos una mayúscula y un número.';
  }

  if (normalized.includes('username does not exist')) {
    return 'El usuario no existe o la contraseña es incorrecta.';
  }

  if (normalized.includes('cannot book a past flight')) {
    return 'No puedes reservar un vuelo pasado.';
  }

  if (normalized.includes('overlapping flight found')) {
    return 'No puedes reservar este vuelo porque se cruza con una reserva existente.';
  }

  if (normalized.includes('error en la validación')) {
    return 'Revisa los campos enviados. El nombre y apellido deben iniciar con mayúscula y la contraseña debe tener mínimo 8 caracteres.';
  }

  return message;
}

export function getApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;
    const data = axiosError.response?.data;

    if (axiosError.code === 'ECONNABORTED') {
      return 'El backend está tardando demasiado en responder. Verifica que el backend esté encendido en http://localhost:8080 y que Vite esté corriendo el proxy.';
    }

    if (!axiosError.response) {
      return 'No se pudo conectar con el backend. Verifica que el backend esté encendido en http://localhost:8080 y que Vite esté corriendo el proxy.';
    }

    if (typeof data === 'string') return translateBackendMessage(data);
    if (data?.detail) return translateBackendMessage(data.detail);
    if (data?.message) return translateBackendMessage(data.message);
    if (data?.title) return translateBackendMessage(data.title);

    if (axiosError.response.status === 403) return 'No tienes permiso para realizar esta acción.';
    if (axiosError.response.status === 404) return 'No se encontró el recurso solicitado.';
    if (axiosError.response.status >= 500) return 'El backend tuvo un problema interno. Intenta nuevamente.';
  }

  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado.';
}

export default api;
