import { apiRequest } from './api'
import type { AuthResponse, LoginPayload, RegisterPayload } from '@/types/auth'

export function login(payload: LoginPayload) {
  return apiRequest<AuthResponse>('/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function register(payload: RegisterPayload) {
  return apiRequest<AuthResponse>('/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}