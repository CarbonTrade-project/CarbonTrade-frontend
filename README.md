# carbon-frontend

使用 React 19、TypeScript 與 Vite 建置的前端專案。

## 環境需求

- [Node.js](https://nodejs.org/) `>= 20.19` 或 `>= 22.12`（建議使用 LTS 版本）
- npm（隨 Node.js 內建）

## 快速開始

### 1. 安裝相依套件

```bash
npm install
```

### 2. 啟動開發伺服器

```bash
npm run dev
```

啟動後，打開瀏覽器前往終端機顯示的網址（預設為 `http://localhost:5173`）。

## 常用指令

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動本機開發伺服器（支援熱更新 HMR） |
| `npm run build` | 執行 TypeScript 型別檢查並打包正式環境檔案至 `dist/` |
| `npm run preview` | 本機預覽 `npm run build` 產出的 `dist/` 內容 |
| `npm run lint` | 使用 ESLint 檢查程式碼風格與潛在問題 |

## 專案結構

```text
carbon-frontend/
├── public/          # 靜態資源
├── src/             # 原始碼
│   ├── assets/      # 圖片與資源檔
│   ├── App.tsx      # 主元件
│   └── main.tsx     # 應用程式進入點
├── index.html       # HTML 進入點
├── package.json     # 專案設定與腳本
└── vite.config.ts   # Vite 設定檔
```

完整的資料流、路由、API 與功能頁面導覽請見[專案導覽](docs/project-tour.md)。
