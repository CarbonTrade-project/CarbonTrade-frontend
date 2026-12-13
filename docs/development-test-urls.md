# 開發測試網址

先在專案根目錄執行 `npm run dev`，預設開發網址為 `http://localhost:5173/`。以下網址只在 Vite 開發模式使用；正式建置會忽略 `dataset`，一律呼叫正式 API。

## 測試資料集

| 情境 | 網址 | 用途 |
|---|---|---|
| 大量資料 | [http://localhost:5173/?dataset=large#/](http://localhost:5173/?dataset=large#/) | 工廠、交易、感測器、員工、日誌與異常資料超過每頁筆數，可查看頁碼切換。 |
| 一般 mock 資料 | [http://localhost:5173/?dataset=mock#/](http://localhost:5173/?dataset=mock#/) | 使用預設範例資料。 |
| 第二組資料 | [http://localhost:5173/?dataset=secondary#/](http://localhost:5173/?dataset=secondary#/) | 顯示第二組範例資料。 |
| 讀取錯誤 | [http://localhost:5173/?dataset=error#/](http://localhost:5173/?dataset=error#/) | 檢查 API 讀取錯誤畫面。 |

`dataset` 查詢參數必須放在 `#` 前面，React Router 的 hash 路徑放在 `#` 後面。例如，大量資料中的北港工廠交易紀錄：

`http://localhost:5173/?dataset=large#/factories/F-101/sales`

上表帶有 `dataset` 的測試網址會啟用本機測試帳號：`owner1`、`owner2`、`emp1`、`emp2`，密碼皆為 `demo123`。一般開發網址仍使用認證 API。`owner1` 對應 F-101，`owner2` 對應 F-102，`emp1` 預設可存取 F-101，`emp2` 尚未指派工廠。
