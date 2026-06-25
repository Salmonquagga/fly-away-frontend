import api from './api';
import type { BookingDetail, FlightSearchResponse, LoginRequest, RegisterRequest, User } from '../types';

export async function registerUser(data: RegisterRequest): Promise<{ id: number }> {
  const response = await api.post('/users/register', data);
  return response.data;
}

export async function loginUser(data: LoginRequest): Promise<{ token: string }> {
  const response = await api.post('/auth/login', data);
  return response.data;
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get('/users/current');
  return response.data;
}

export async function searchFlights(params: {
  flightNumber?: string;
  airlineName?: string;
  estDepartureTimeFrom?: string;
  estDepartureTimeTo?: string;
}): Promise<FlightSearchResponse> {
  const response = await api.get('/flights/search', { params });
  return response.data;
}

export async function bookFlight(flightId: number): Promise<{ id: number }> {
  const response = await api.post('/flights/book', { flightId });
  return response.data;
}

export async function getBooking(id: number): Promise<BookingDetail> {
  const response = await api.get(`/flights/book/${id}`);
  return response.data;
}
