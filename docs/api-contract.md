# CarbonTrade 前後端 API 規格文件

> Base URL：`/api/v1`（本機開發透過 Vite proxy 代理至 `http://127.0.0.1:8000`）
> Content-Type：`application/json`

## 0. 端點總覽

| 端點 | 方法 | 權限 | 串接狀態 |
|---|---|---|---|
| `/api/v1/auth/me` | `GET` / `PATCH` | Bearer Token | 已接真實後端 |
| `/api/v1/auth/login` | `POST` | AllowAny | 已接真實後端 |
| `/api/v1/auth/register` | `POST` | AllowAny | 已接真實後端（含 `new_factory`） |
| `/api/v1/auth/logout` | `POST` | AllowAny | 已接真實後端 |
| `/api/v1/factories` | `GET` / `POST` | GET 公開 / POST 需登入 | 已接真實後端（支援 `?name__icontains=`） |
| `/api/v1/factories/:factoryId` | `GET` / `PATCH` | GET 公開 / PATCH 需登入 | 已接真實後端 |
| `/api/v1/factories/:factoryId/sales` | `GET` | AllowAny | 已接真實後端 |
| `/api/v1/exchanges/:exchangeId` | `GET` | AllowAny | 已接真實後端 |
| `/api/v1/factories/:factoryId/sensors` | `GET` / `POST` | 需登入（該廠） | 開發期暫由 `withMock` 模擬（支援 `?q=`） |
| `/api/v1/factories/:factoryId/sensors/:sensorId` | `GET` / `PATCH` / `DELETE` | 需登入（該廠） | 開發期暫由 `withMock` 模擬 |
| `/api/v1/factories/:factoryId/sensors/:sensorId/logs` | `GET` / `POST` | 需登入（該廠） | 開發期暫由 `withMock` 模擬 |
| `/api/v1/factories/:factoryId/sensors/:sensorId/anomalies` | `GET` / `POST` | 需登入（該廠） | 開發期暫由 `withMock` 模擬（支援 `?q=`） |
| `/api/v1/factories/:factoryId/sensors/:sensorId/anomalies/:anomalyId` | `PATCH` | 需登入（該廠） | 開發期暫由 `withMock` 模擬 |
| `/api/v1/factories/:factoryId/employees` | `GET` / `POST` | 需登入（該廠） | 開發期暫由 `withMock` 模擬（支援 `?q=`） |
| `/api/v1/factories/:factoryId/employees/:employeeId` | `PATCH` / `DELETE` | 需登入（負責人） | 開發期暫由 `withMock` 模擬 |
| `/api/v1/factories/:factoryId/available-employees` | `GET` | 需登入（負責人） | 待後端補齊 |

---

## 1. 認證方式（Bearer Token）

- 登入或註冊成功後，後端於 Response JSON 回傳 `access_token`（JWT，預設效期 1 天）。
- 前端將 `access_token` 存於 `localStorage`（key: `carbontrade.auth.access_token`）。
- 之後每次請求自動帶入 Header：
  ```http
  Authorization: Bearer <access_token>
  ```
- 若憑證過期或無效，受保護端點回傳 `401 UNAUTHORIZED`。

---

## 2. 統一回應與錯誤格式

### 清單回應
```json
{
  "items": [ ... ]
}
```

### 錯誤回應
```json
{
  "code": "BAD_REQUEST | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | SERVER_ERROR",
  "message": "可讀錯誤訊息（欄位錯誤會自動攤平，例如 username: 此帳號名稱已被註冊。）",
  "details": {}
}
```

---

## 3. 認證 API（Auth）

### 3.1 取得目前登入者
- **GET** `/api/v1/auth/me`
- **權限**：需帶有效 `Authorization: Bearer <token>`
- **200 Response**：
```json
{
  "user_id": "1",
  "username": "owner1",
  "display_name": "林美華",
  "role": "owner",
  "owned_factory_ids": ["B000000001"],
  "assigned_factory_ids": [],
  "job_title": "",
  "telephone": ""
}
```
- **401 Response**：未登入或憑證已過期。

### 3.1.1 更新個人資訊
- **PATCH** `/api/v1/auth/me`
- **權限**：需帶有效 `Authorization: Bearer <token>`
- **Request Body（皆為選填）**：
```json
{
  "display_name": "林美華",
  "job_title": "環安衛主管",
  "telephone": "0912-345-678",
  "current_password": "old_password",
  "new_password": "new_password"
}
```
> 若填寫 `new_password`，後端會驗證 `current_password` 是否正確。
- **200 Response**：更新後的 `AuthUserDto`。

### 3.2 登入
- **POST** `/api/v1/auth/login`
- **權限**：公開（AllowAny）
- **Request Body**：
```json
{
  "username": "owner1",
  "password": "your_password"
}
```
- **200 Response**：同 `/auth/me`，額外包含 `"access_token": "<jwt>"`。
- **401 Response**：帳號或密碼錯誤。

### 3.3 註冊帳號（可同步建立並綁定新工廠）
- **POST** `/api/v1/auth/register`
- **權限**：公開（AllowAny）
- **規則**：
  - `role` 為 `"owner"` 時，**必須**提供 `owned_factory_id`（綁定現有工廠）或 `new_factory`（於同一 transaction 建立新工廠並綁定），否則回傳 `400`。
  - `role` 為 `"employee"` 時不可傳 `new_factory`。
- **Request Body（綁定既有工廠）**：
```json
{
  "username": "owner1",
  "display_name": "林美華",
  "password": "your_password",
  "role": "owner",
  "owned_factory_id": "B000000001"
}
```
- **Request Body（同步建立新工廠）**：
```json
{
  "username": "owner2",
  "display_name": "王小明",
  "password": "your_password",
  "role": "owner",
  "new_factory": {
    "factory_id": "B000000099",
    "name": "新綠能廠",
    "address": "新竹市東區光復路12號",
    "purpose": "儲能設備製造",
    "carbon_balance": 1000.0
  }
}
```
- **Request Body（註冊員工）**：
```json
{
  "username": "emp1",
  "display_name": "陳志明",
  "password": "your_password",
  "role": "employee",
  "job_title": "儀電工程師",
  "telephone": "0928-765-432"
}
```
- **201 Response**：同 `/auth/me`，額外包含 `"access_token": "<jwt>"`。

### 3.4 登出
- **POST** `/api/v1/auth/logout`
- **權限**：公開（AllowAny）
- **200 Response**：`{ "detail": "Logged out" }`

---

## 4. 工廠與碳交易 API（Public Read / Authenticated Write）

### 4.1 工廠列表與搜尋
- **GET** `/api/v1/factories`
- **權限**：公開（AllowAny）
- **Query Parameters**：
  - `name__icontains`（選填）：依工廠名稱模糊搜尋（前端工廠列表與註冊頁搜尋皆呼叫此參數）
  - `factory_index`（選填）：依工廠編號精確過濾
  - `purpose`（選填）：依用途過濾
  - `page` / `limit`（選填）：分頁參數
- **200 Response**：
```json
{
  "items": [
    {
      "factory_id": "B000000001",
      "name": "晶昇半導體廠",
      "address": "新竹市東區光復路12號",
      "purpose": "半導體晶圓製造",
      "carbon_balance": 11129.98,
      "latest_sale": {
        "transaction_time": "2026-11-30 21:45",
        "quantity_sold": 71
      }
    }
  ]
}
```

### 4.2 單一工廠資訊查詢與更新
- **GET** `/api/v1/factories/:factoryId`
  - **權限**：公開（AllowAny）
  - **200 Response**：單筆 `FactorySummaryDto`（同上 `items` 元素）。
- **PATCH** `/api/v1/factories/:factoryId`
  - **權限**：需登入（IsAuthenticated）
  - **Request Body（皆為選填）**：`{ "name", "address", "purpose", "carbon_balance" }`
  - **200 Response**：更新後的 `FactorySummaryDto`。

### 4.3 建立工廠（已登入用）
- **POST** `/api/v1/factories`
- **權限**：需登入（IsAuthenticated）
- **Request Body**：
```json
{
  "factory_id": "B000000099",
  "name": "新綠能廠",
  "address": "新竹市東區光復路12號",
  "purpose": "儲能設備製造",
  "carbon_balance": 1000.0
}
```
- **201 Response**：建立後的 `FactorySummaryDto`。

### 4.4 工廠交易紀錄
- **GET** `/api/v1/factories/:factoryId/sales`
- **權限**：公開（AllowAny）
- **200 Response**：
```json
{
  "items": [
    {
      "sale_id": "R000000001",
      "factory_id": "B000000001",
      "transaction_time": "2026-11-30 21:45",
      "quantity_sold": 71,
      "unit_price": 22.81,
      "currency": "USD",
      "payment_status": "pending",
      "exchange_id": "Xpansiv",
      "exchange_name": "Xpansiv"
    }
  ]
}
```

### 4.5 交易所詳細資訊
- **GET** `/api/v1/exchanges/:exchangeId`
- **權限**：公開（AllowAny）
- **200 Response**：
```json
{
  "exchange_id": "Xpansiv",
  "name": "Xpansiv",
  "country": "USA",
  "currency": "USD"
}
```

---

## 5. 感測器與日誌 API（需登入且具該廠權限）

### 5.1 查詢工廠感測器（支援後端搜尋）
- **GET** `/api/v1/factories/:factoryId/sensors`
- **Query Parameters**：
  - `q`（選填）：依感測器編號、廠牌型號、資料範圍或備註關鍵字搜尋
- **200 Response**：
```json
{
  "items": [
    {
      "sensor_id": "S-101",
      "factory_id": "B000000001",
      "manufacturer_model": "Siemens QPA2062-CO2",
      "measurement_range": "0–2,000 ppm 二氧化碳",
      "notes": "主排氣管線即時監測點"
    }
  ]
}
```

### 5.2 新增感測器（僅廠區負責人）
- **POST** `/api/v1/factories/:factoryId/sensors`
- **Request Body**：
```json
{
  "sensor_id": "S-109",
  "manufacturer_model": "Yokogawa TDLS8000",
  "measurement_range": "0–5,000 ppm",
  "notes": "二號鍋爐出口"
}
```
- **201 Response**：單筆 `SensorDetailsDto`。

### 5.3 單筆感測器查詢 / 更新 / 刪除
- **GET** `/api/v1/factories/:factoryId/sensors/:sensorId` → `200 SensorDetailsDto`
- **PATCH** `/api/v1/factories/:factoryId/sensors/:sensorId`（僅廠區負責人）
  - Body：`{ "manufacturer_model", "measurement_range", "notes" }`
  - Response：`200 SensorDetailsDto`
- **DELETE** `/api/v1/factories/:factoryId/sensors/:sensorId`（僅廠區負責人）→ `204 No Content`

### 5.4 感測器日誌
- **GET** `/api/v1/factories/:factoryId/sensors/:sensorId/logs`
- **200 Response**：
```json
{
  "items": [
    {
      "log_id": "LOG-S-101-1",
      "sensor_id": "S-101",
      "timestamp": "2026-12-18 09:15",
      "log_type": "INFO",
      "text": "例行零點校正完成"
    }
  ]
}
```
- **POST** `/api/v1/factories/:factoryId/sensors/:sensorId/logs`：Body `{ "timestamp", "text" }`
- **PATCH** `/api/v1/factories/:factoryId/sensors/:sensorId/logs/:logId`：Body `{ "timestamp", "text" }`

---

## 6. 異常紀錄 API（需登入且具該廠權限）

### 6.1 查詢感測器異常（支援後端搜尋）
- **GET** `/api/v1/factories/:factoryId/sensors/:sensorId/anomalies`
- **Query Parameters**：
  - `q`（選填）：依異常編號、感測器、類型、描述或修改者搜尋
- **200 Response**：
```json
{
  "items": [
    {
      "anomaly_id": "ANM-101",
      "factory_id": "B000000001",
      "sensor_id": "S-101",
      "type": "濃度超標警示",
      "description": "排氣管線瞬間濃度超過警戒值",
      "handling_status": 0,
      "log_ids": ["LOG-S-101-2"],
      "handler_employee_ids": ["EMP-001"],
      "updated_by": "1"
    }
  ]
}
```
> `handling_status`：`0` = 未處理（`unresolved`），`1` = 已處理（`resolved`）。

### 6.2 新增 / 更新異常處理狀態
- **POST** `/api/v1/factories/:factoryId/sensors/:sensorId/anomalies`
  - Body：`{ "type", "description", "log_ids", "handler_employee_ids?" }`
- **PATCH** `/api/v1/factories/:factoryId/sensors/:sensorId/anomalies/:anomalyId`
  - Body：`{ "handling_status": 0 | 1, "updated_by": "<user_id>" }`（欄位皆為選填）
  - Response：`200 AnomalyRecordDto`

---

## 7. 員工管理 API（需登入；新增/編輯/移除僅限廠區負責人）

### 7.1 查詢工廠員工（支援後端搜尋）
- **GET** `/api/v1/factories/:factoryId/employees`
- **Query Parameters**：
  - `q`（選填）：依員工編號、姓名、職稱或電話關鍵字搜尋
- **200 Response**：
```json
{
  "items": [
    {
      "employee_id": "EMP-001",
      "factory_id": "B000000001",
      "name": "林美華",
      "job_title": "環安衛主管",
      "telephone": "0912-345-678"
    }
  ]
}
```

### 7.2 搜尋尚未指派的註冊員工
- **GET** `/api/v1/factories/:factoryId/available-employees?query=<keyword>`
- **200 Response**：單筆 `AuthUserDto`（同 `/auth/me`）；找不到回 `404`。

### 7.3 加入 / 更新 / 移除工廠員工
- **POST** `/api/v1/factories/:factoryId/employees`
  - Body：`{ "employee_user_id": "<user_id>" }`
  - Response：`201 EmployeeRecordDto`
- **PATCH** `/api/v1/factories/:factoryId/employees/:employeeId`
  - Body：`{ "name", "job_title", "telephone" }`
  - Response：`200 EmployeeRecordDto`
- **DELETE** `/api/v1/factories/:factoryId/employees/:employeeId` → `204 No Content`
