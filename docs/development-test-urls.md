# 開發與 API 測試指南

先在後端啟動 Django（預設 `http://127.0.0.1:8000`），再於前端根目錄執行 `npm run dev`（預設 `http://localhost:5173/`）。
前端開發模式下透過 `vite.config.ts` 的 `/api` proxy 轉發到後端，不需設定跨域 Cookie。

---

## 1. 開發測試網址

| 頁面 | 網址 | 說明 |
|---|---|---|
| 工廠列表（首頁） | `http://localhost:5173/#/` | 檢視工廠列表、呼叫後端 API 搜尋工廠名稱（自己的公司為淡藍底色） |
| 登入 | `http://localhost:5173/#/login` | 登入取得 JWT `access_token`（存入 `localStorage`） |
| 建立帳戶 | `http://localhost:5173/#/register` | 註冊負責人或員工；搜尋不到工廠時可右側展開同步建立新工廠 |
| 帳戶與工廠設定 | `http://localhost:5173/#/profile` | 修改個人資訊／密碼，廠區負責人可同步修改所屬工廠資訊 |
| 交易紀錄 | `http://localhost:5173/#/factories/B000000001/sales` | 查看交易紀錄；點交易所名稱彈出詳細視窗 |
| 感測器 | `http://localhost:5173/#/factories/B000000001/sensors` | 搜尋／`+` 新增感測器；點擊開啟右側抽屜與左側展開日誌 |
| 員工 | `http://localhost:5173/#/factories/B000000001/employees` | 搜尋／`+` 加入／編輯／移除工廠員工 |
| 異常 | `http://localhost:5173/#/factories/B000000001/anomalies` | 搜尋異常、切換處理狀態；點擊感測器或日誌直接開啟同款抽屜 |

---

## 2. 局部 Mock 模式（`withMock`）

開發測試時，可透過以下任一方式啟用局部 mock（正式環境 `vite build` 會自動關閉）：

1. 在 `.env` 設定 `VITE_USE_MOCK=true`
2. 或在網址 `#` 前面加上 `?mock=1`，例如：
   `http://localhost:5173/?mock=1#/factories/B000000001/sensors`

### Mock 與真實 API 分工
- **一律走真實後端 API**：`/api/v1/auth/*`、`/api/v1/factories`、`/api/v1/factories/:id`、`/api/v1/factories/:id/sales`、`/api/v1/exchanges/:id`
- **由 `src/api/mockData.ts` 提供假資料（支援新增／編輯／刪除／`?q=` 搜尋）**：
  - `/api/v1/factories/:factoryId/sensors`（含單筆與 `logs`）
  - `/api/v1/factories/:factoryId/sensors/:sensorId/anomalies`
  - `/api/v1/factories/:factoryId/employees`
- 啟用 `?mock=1` 或 `VITE_USE_MOCK=true` 時，`AuthGate` 與廠區管理按鈕會自動放行以利介面測試；Header 仍會依 `localStorage` 是否有 `carbontrade.auth.access_token` 決定是否顯示工廠資訊與四個功能按鈕。

---

## 3. 自動化與互動式 API 測試

- **前端 API 單元測試**：
  ```bash
  npm test
  ```
  執行 [src/api/api.test.ts](../src/api/api.test.ts)，驗證路由編碼、錯誤正規化、Bearer Token 存取、401 事件派發、`withMock` 局部攔截、註冊同步建立工廠、更新個人與工廠資訊。
- **後端 Swagger API 文件**：
  啟動 Django 後開啟 `http://127.0.0.1:8000/api/docs/`。
- **完整前後端 API 規格**：
  見 [docs/api-contract.md](./api-contract.md)。
