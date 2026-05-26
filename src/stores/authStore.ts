import { defineStore } from 'pinia'

interface AuthState {
  token: string
  isLoading: boolean
  errorMessage: string
}

interface LoginPayload {
  email: string
  password: string
  rememberMe?: boolean
}

const ACCESS_TOKEN_KEY = 'access_token'

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: localStorage.getItem(ACCESS_TOKEN_KEY) || '',
    isLoading: false,
    errorMessage: '',
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
  },

  actions: {
    async login(payload: LoginPayload) {
      this.isLoading = true
      this.errorMessage = ''

      try {
        if (!payload.email.trim()) {
          throw new Error('請輸入電子郵件')
        }

        if (!payload.password.trim()) {
          throw new Error('請輸入密碼')
        }

        const fakeToken = `mock-token-${Date.now()}`

        this.token = fakeToken
        localStorage.setItem(ACCESS_TOKEN_KEY, fakeToken)
      } catch (error) {
        this.errorMessage = error instanceof Error ? error.message : '登入失敗'
        throw error
      } finally {
        this.isLoading = false
      }
    },

    logout() {
      this.token = ''
      this.errorMessage = ''
      localStorage.removeItem(ACCESS_TOKEN_KEY)
    },
  },
})