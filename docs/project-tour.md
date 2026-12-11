# 專案導覽

這份文件說明 CarbonTrade 前端的主要入口、功能分層，以及正式 API 和開發測試資料的界線。

## 從哪裡開始看

1. `index.html` 提供瀏覽器載入的 HTML 容器。
2. `src/main.tsx` 建立 React root，載入全域樣式並掛載 `App`。
3. `src/App.tsx` 建立 HashRouter、API 服務與登入狀態 Provider，並把路徑對應至各頁面。
4. `src/pages/` 放置功能頁面和頁面控制器；`src/components/` 放置跨頁共用元件。

## 主要目錄

| 路徑 | 用途 |
| --- | --- |
| `src/api/` | 正式 HTTP client、API 路徑、錯誤處理、DTO 與查詢／登入服務 |
| `src/model/` | 共用型別、服務介面、登入狀態、查詢服務 Context |
| `src/controller/` | 路由導覽、非同步查詢狀態與格式化工具 |
| `src/pages/` | 工廠、交易、交易所、感測器、日誌、異常、員工、登入與註冊頁面 |
| `src/components/` | App 外框、分頁、工廠頁籤、登入保護與載入／錯誤狀態 |
| `src/dev-api/` | 開發與測試使用的模擬 HTTP transport、資料服務、登入服務及錯誤服務 |
| `src/mocks/` | 靜態範例資料集；提供明確指定的開發測試情境 |
| `src/test/` | Vitest 共用環境設定 |
| `docs/` | API 合約與開發測試網址說明 |
| `openspec/` | 功能規格、設計與變更任務紀錄 |

## 路由與頁面

應用使用 `react-router-dom` 的 `HashRouter`，所以頁面路徑放在網址的 `#` 後方。`src/App.tsx` 直接把路徑對應至頁面；頁面透過 `useParams` 讀取動態參數、透過 `useNavigate` 執行程式化導頁，靜態路徑常數放在 `src/controller/navigation.ts`。

主要路徑包括工廠列表、登入、註冊、工廠交易紀錄、交易所詳情、感測器列表與詳情、感測器日誌，以及員工頁面。工廠內部資料路由會經過 `AuthGate` 檢查登入和工廠權限。

大部分資料頁面採用相同流程：頁面呼叫對應 controller，controller 透過 `useAsyncQuery` 向 `FactoryQueryService` 讀取資料，頁面再呈現載入、錯誤、空資料或成功狀態。需要修改 API 欄位映射時，先看 `src/api/apiDtos.ts`；需要修改端點時，看 `src/api/apiRoutes.ts` 與 `docs/api-contract.md`。

## 正式 API、登入與開發資料

- `src/api/apiClient.ts` 負責 HTTP 請求；登入服務由 `src/api/httpAuthService.ts` 提供。登入狀態由 `src/model/AuthContext.tsx` 管理，API 的 cookie 身分驗證由後端設定與驗證。
- `src/App.tsx` 在沒有注入測試服務時，正式建置和未指定 `dataset` 的情況都建立正式 API 查詢服務。
- 開發時可用網址參數明確選取 `dataset=mock`、`dataset=secondary`、`dataset=large` 或 `dataset=error`。這些情境使用 `src/dev-api/` 與 `src/mocks/`；`large` 用於檢視分頁。
- Vitest 測試位於 `src/*.test.tsx`、`src/dev-api/api.test.ts`；共用設定在 `vitest.config.ts` 和 `src/test/setup.ts`。

## 常用指令

| 指令 | 用途 |
| --- | --- |
| `npm run dev` | 啟動開發伺服器 |
| `npm run build` | 執行 TypeScript 專案檢查並建立正式版輸出 |
| `npm run lint` | 執行 ESLint |
| `npm run test` | 執行 Vitest 測試 |
| `npm run preview` | 預覽正式版輸出 |

