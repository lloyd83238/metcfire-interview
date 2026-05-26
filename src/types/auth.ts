export interface LoginPayload {
    email: string
    password: string
  }
  
  export interface RegisterPayload {
    email: string
    password: string
    name?: string
  }
  
  export interface AuthResponse {
    token: string
    user?: {
      id: number | string
      email: string
      name?: string
    }
  }