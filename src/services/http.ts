import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
  },
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  const interviewerName = import.meta.env.VITE_INTERVIEWER_NAME

  config.headers.interviewerName = interviewerName

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      'API 請求失敗，請稍後再試'

    return Promise.reject(new Error(message))
  },
)

export default http