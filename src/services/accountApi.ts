import http from '@/services/http'

import type { Account, AccountFormDto } from '@/types/account'

interface AccountListResponse {
  data?: Account[]
  accounts?: Account[]
  items?: Account[]
}

function normalizeAccountList(responseData: Account[] | AccountListResponse) {
  if (Array.isArray(responseData)) {
    return responseData
  }

  return responseData.data || responseData.accounts || responseData.items || []
}

export async function getAccounts(params?: {
  name?: string
  email?: string
}) {
  const response = await http.get<Account[] | AccountListResponse>('/accounts', {
    params: {
      ...params,
      _timestamp: Date.now(),
    },
  })

  return normalizeAccountList(response.data)
}

export async function getAccountById(id: string) {
  const response = await http.get<Account>(`/account/${id}`)

  return response.data
}

export async function createAccount(payload: AccountFormDto) {
  const response = await http.post<Account>('/create-account', payload)

  return response.data
}

export async function updateAccount(id: string, payload: AccountFormDto) {
  const response = await http.patch<Account>(`/update-account/${id}`, payload)

  return response.data
}

export async function deleteAccount(id: string) {
  await http.delete(`/delete-account/${id}`)
}