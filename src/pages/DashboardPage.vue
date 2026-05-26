<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import {
  createAccount,
  deleteAccount,
  getAccounts,
  updateAccount,
} from '@/services/accountApi'

import type { Account } from '@/types/account'
import { AccountStatus, RoleLevel } from '@/types/account'

type AccountModalMode = 'create' | 'edit'

const router = useRouter()
const authStore = useAuthStore()

const searchKeyword = ref('')
const accounts = ref<Account[]>([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const isAccountModalOpen = ref(false)
const accountModalMode = ref<AccountModalMode>('create')
const editingAccountId = ref('')

const accountForm = ref({
  name: '',
  email: '',
  roleLevel: RoleLevel.Admin,
  status: AccountStatus.On,
})

const filteredAccounts = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()

  if (!keyword) {
    return accounts.value
  }

  return accounts.value.filter((account) => {
    return (
      account.name.toLowerCase().includes(keyword) ||
      account.email.toLowerCase().includes(keyword) ||
      getRoleLabel(account.roleLevel).toLowerCase().includes(keyword)
    )
  })
})

const enabledAccountCount = computed(() => {
  return accounts.value.filter((account) => account.status === AccountStatus.On).length
})

const disabledAccountCount = computed(() => {
  return accounts.value.filter((account) => account.status === AccountStatus.Off).length
})

const accountModalTitle = computed(() => {
  return accountModalMode.value === 'create' ? '新增帳號' : '編輯帳號'
})

const accountSubmitText = computed(() => {
  if (isSubmitting.value) {
    return accountModalMode.value === 'create' ? '新增中...' : '儲存中...'
  }

  return accountModalMode.value === 'create' ? '新增帳號' : '儲存變更'
})

function getRoleLabel(roleLevel: Account['roleLevel']) {
  const roleMap: Record<string, string> = {
    [RoleLevel.Admin]: '管理員',
    [RoleLevel.User]: '用戶',
    [RoleLevel.Editor]: '編輯',
  }

  return roleMap[roleLevel] || roleLevel
}

function getStatusLabel(status: Account['status']) {
  const statusMap: Record<string, string> = {
    [AccountStatus.On]: '啟用',
    [AccountStatus.Off]: '停用',
  }

  return statusMap[status] || status
}

function formatDate(dateValue?: string) {
  if (!dateValue) {
    return '無日期'
  }

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return dateValue
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getAccountDate(account: Account) {
  return formatDate(account.createdAt || account.updatedAt)
}

function resetAccountForm() {
  accountForm.value = {
    name: '',
    email: '',
    roleLevel: RoleLevel.Admin,
    status: AccountStatus.On,
  }
}

async function fetchAccounts() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    accounts.value = await getAccounts()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '取得帳號資料失敗'
  } finally {
    isLoading.value = false
  }
}

function handleLogout() {
  authStore.logout()
  router.push('/login')
}

function handleCreateAccount() {
  accountModalMode.value = 'create'
  editingAccountId.value = ''
  resetAccountForm()
  isAccountModalOpen.value = true
}

function handleEditAccount(account: Account) {
  accountModalMode.value = 'edit'
  editingAccountId.value = account.id

  accountForm.value = {
    name: account.name,
    email: account.email,
    roleLevel: account.roleLevel,
    status: account.status,
  }

  isAccountModalOpen.value = true
}

function closeAccountModal() {
  isAccountModalOpen.value = false
  editingAccountId.value = ''
  resetAccountForm()
}

async function handleSubmitAccount() {
  isSubmitting.value = true
  errorMessage.value = ''

  try {
    const payload = {
      name: accountForm.value.name,
      email: accountForm.value.email,
      roleLevel: accountForm.value.roleLevel,
      status: accountForm.value.status,
    }

    if (accountModalMode.value === 'create') {
      await createAccount(payload)
    } else {
      await updateAccount(editingAccountId.value, payload)
    }

    closeAccountModal()
    await fetchAccounts()
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : accountModalMode.value === 'create'
          ? '新增帳號失敗'
          : '更新帳號失敗'
  } finally {
    isSubmitting.value = false
  }
}

async function handleDeleteAccount(account: Account) {
  const confirmed = window.confirm(`確定要刪除「${account.name}」嗎？`)

  if (!confirmed) {
    return
  }

  try {
    await deleteAccount(account.id)
    accounts.value = accounts.value.filter((item) => item.id !== account.id)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '刪除帳號失敗'
  }
}

onMounted(() => {
  fetchAccounts()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="border-b border-gray-200 bg-white shadow-sm">
      <div class="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="h-6 w-6 text-white"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <path d="M16 3.128a4 4 0 0 1 0 7.744" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <circle cx="9" cy="7" r="4" />
              </svg>
            </div>

            <div>
              <h1 class="text-2xl font-bold text-gray-900">帳號管理系統</h1>
              <p class="text-gray-600">管理您的所有帳號</p>
            </div>
          </div>

          <button
            type="button"
            class="flex items-center gap-2 rounded-lg px-4 py-2 text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
            @click="handleLogout"
          >
            <span>登出</span>
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="mb-6 flex flex-col gap-4 sm:flex-row">
        <div class="relative flex-1">
          <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-5 w-5 text-gray-400"
              aria-hidden="true"
            >
              <path d="m21 21-4.34-4.34" />
              <circle cx="11" cy="11" r="8" />
            </svg>
          </div>

          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜尋帳號（姓名、郵件、角色）..."
            class="block w-full rounded-lg border border-gray-300 py-3 pr-3 pl-10 transition focus:border-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <button
          type="button"
          class="flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-6 py-3 text-white transition duration-200 hover:bg-indigo-700"
          @click="handleCreateAccount"
        >
          ＋ 新增帳號
        </button>
      </div>

      <p
        v-if="errorMessage"
        class="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-600"
      >
        {{ errorMessage }}
      </p>

      <div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <p class="mb-1 text-gray-600">總帳號數</p>
          <p class="text-lg text-gray-900">{{ accounts.length }}</p>
        </div>

        <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <p class="mb-1 text-gray-600">啟用中</p>
          <p class="text-lg text-gray-900">{{ enabledAccountCount }}</p>
        </div>

        <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <p class="mb-1 text-gray-600">已停用</p>
          <p class="text-lg text-gray-900">{{ disabledAccountCount }}</p>
        </div>
      </div>

      <div
        v-if="isLoading"
        class="rounded-lg border border-gray-200 bg-white p-10 text-center text-gray-500 shadow-sm"
      >
        帳號資料載入中...
      </div>

      <div
        v-else-if="filteredAccounts.length > 0"
        class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        <article
          v-for="account in filteredAccounts"
          :key="account.id"
          class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
        >
          <div class="mb-4 flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="h-6 w-6"
                  aria-hidden="true"
                >
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>

              <div>
                <h3 class="text-lg text-gray-900">{{ account.name }}</h3>
                <span
                  class="mt-1 inline-block rounded-full px-2 py-1 text-sm text-white"
                  :class="account.status === AccountStatus.On ? 'bg-green-500' : 'bg-gray-400'"
                >
                  {{ getStatusLabel(account.status) }}
                </span>
              </div>
            </div>
          </div>

          <div class="mb-4 space-y-3">
            <div class="flex items-center gap-2 text-gray-600">
              <span class="shrink-0">✉️</span>
              <span class="break-all">{{ account.email }}</span>
            </div>

            <div class="flex items-center gap-2 text-gray-600">
              <span class="shrink-0">👤</span>
              <span>{{ getRoleLabel(account.roleLevel) }}</span>
            </div>

            <div class="flex items-center gap-2 text-gray-600">
              <span class="shrink-0">📅</span>
              <span>{{ getAccountDate(account) }}</span>
            </div>
          </div>

          <div class="flex gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-indigo-600 transition hover:bg-indigo-100"
              @click="handleEditAccount(account)"
            >
              編輯
            </button>

            <button
              type="button"
              class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-red-600 transition hover:bg-red-100"
              @click="handleDeleteAccount(account)"
            >
              刪除
            </button>
          </div>
        </article>
      </div>

      <div
        v-else
        class="rounded-lg border border-gray-200 bg-white p-10 text-center text-gray-500 shadow-sm"
      >
        找不到符合條件的帳號
      </div>
    </main>

    <div
      v-if="isAccountModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        class="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div
          class="sticky top-0 flex items-center justify-between rounded-t-2xl border-b border-gray-200 bg-white px-6 py-4"
        >
          <h2 class="text-xl font-bold text-gray-900">
            {{ accountModalTitle }}
          </h2>

          <button
            type="button"
            class="rounded-lg p-2 transition hover:bg-gray-100"
            @click="closeAccountModal"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-5 w-5 text-gray-500"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form class="p-6" @submit.prevent="handleSubmitAccount">
          <div class="space-y-5">
            <div>
              <label for="account-name" class="mb-2 block text-gray-700">
                姓名 <span class="text-red-500">*</span>
              </label>

              <input
                id="account-name"
                v-model="accountForm.name"
                type="text"
                class="block w-full rounded-lg border border-gray-300 px-4 py-3 transition focus:border-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                placeholder="請輸入姓名"
                required
              />
            </div>

            <div>
              <label for="account-email" class="mb-2 block text-gray-700">
                電子郵件 <span class="text-red-500">*</span>
              </label>

              <input
                id="account-email"
                v-model="accountForm.email"
                type="email"
                class="block w-full rounded-lg border border-gray-300 px-4 py-3 transition focus:border-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                placeholder="email@example.com"
                required
              />
            </div>

            <div>
              <label for="account-role" class="mb-2 block text-gray-700">
                角色 <span class="text-red-500">*</span>
              </label>

              <select
                id="account-role"
                v-model="accountForm.roleLevel"
                class="block w-full rounded-lg border border-gray-300 px-4 py-3 transition focus:border-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                required
              >
                <option :value="RoleLevel.Admin">管理員</option>
                <option :value="RoleLevel.Editor">編輯</option>
                <option :value="RoleLevel.User">用戶</option>
              </select>
            </div>

            <div>
              <label for="account-status" class="mb-2 block text-gray-700">
                狀態 <span class="text-red-500">*</span>
              </label>

              <select
                id="account-status"
                v-model="accountForm.status"
                class="block w-full rounded-lg border border-gray-300 px-4 py-3 transition focus:border-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                required
              >
                <option :value="AccountStatus.On">啟用</option>
                <option :value="AccountStatus.Off">停用</option>
              </select>
            </div>
          </div>

          <div class="mt-8 flex gap-3">
            <button
              type="button"
              class="flex-1 rounded-lg bg-gray-100 px-4 py-3 text-gray-700 transition hover:bg-gray-200"
              @click="closeAccountModal"
            >
              取消
            </button>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="flex-1 rounded-lg bg-indigo-600 px-4 py-3 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ accountSubmitText }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>