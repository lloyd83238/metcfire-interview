# Metcfire Frontend Interview

Vue 3 + TypeScript 帳號管理系統面試題實作。

## 專案技術

- Vue 3
- TypeScript
- Vite
- Vue Router
- Pinia
- Axios
- Tailwind CSS

## Node.js 版本

```bash
v22.12.0
```

## 專案啟動

### 安裝依賴

```bash
npm install
```

### 啟動開發環境

```bash
npm run dev
```

### 打包正式環境

```bash
npm run build
```

### 預覽正式環境

```bash
npm run preview
```

## 環境變數

請在專案根目錄建立 `.env`：

```env
VITE_API_BASE_URL=https://api-frontend-interview-server.metcfire.com.tw
VITE_INTERVIEWER_NAME=Derick
```

## 功能實作

### Authentication

- 前端登入流程
- 登入後自動導向 Dashboard
- Router Guard
- 登出後清除登入狀態

### Account Management

- 取得帳號列表
- 搜尋帳號
- 新增帳號
- 編輯帳號
- 刪除帳號
- 帳號統計資訊
- 錯誤處理
- Modal 表單

## API 串接

API Base URL：

```text
https://api-frontend-interview-server.metcfire.com.tw
```

API request 統一由 `src/services/http.ts` 封裝，包含：

- Base URL 設定
- `interviewerName` header
- 登入後自動帶入 Authorization header
- API error handling

## 專案結構

```text
src
├── assets
│   └── main.css
├── components
│   └── ui
├── pages
│   ├── DashboardPage.vue
│   └── LoginPage.vue
├── router
│   └── index.ts
├── services
│   ├── accountApi.ts
│   ├── api.ts
│   ├── authApi.ts
│   └── http.ts
├── stores
│   └── authStore.ts
├── types
│   ├── account.ts
│   └── auth.ts
├── App.vue
└── main.ts
```

## 實作重點

- 使用 Composition API 撰寫頁面邏輯
- 使用 TypeScript 定義帳號資料型別與 Enum
- 使用 Pinia 管理登入狀態
- 使用 Vue Router 處理頁面切換與路由守衛
- 使用 Axios 封裝 API request
- 使用 Tailwind CSS 還原設計稿與 RWD 版面