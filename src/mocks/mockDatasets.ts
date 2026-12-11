import type {
  AnomalyRecord,
  EmployeeRecord,
  ExchangeDetails,
  PaymentStatus,
  SensorDetails,
  SensorLogEntry,
} from '../model/types';
export interface SampleFactoryRow {
  readonly id: string;
  readonly name: string;
  readonly carbonBalance: number;
  readonly address?: string;
}

export interface SampleSaleRow {
  readonly id: string;
  readonly factoryId: string;
  readonly transactionTime: string;
  readonly quantitySold: number;
  readonly unitPrice: number;
  readonly paymentStatus: PaymentStatus;
  readonly exchangeId: string;
}

export interface SampleDataset {
  readonly factories: readonly SampleFactoryRow[];
  readonly exchanges: readonly ExchangeDetails[];
  readonly sales: readonly SampleSaleRow[];
  readonly sensors: readonly SensorDetails[];
  readonly sensorLogs: readonly SensorLogEntry[];
  readonly anomalies?: readonly AnomalyRecord[];
  readonly employees: readonly EmployeeRecord[];
}

export const DEFAULT_SAMPLE_DATASET: SampleDataset = {
  factories: [
    {
      id: 'F-101',
      name: '北港工廠',
      carbonBalance: 1420,
    },
    {
      id: 'F-102',
      name: '台中組裝廠',
      carbonBalance: 860,
    },
    {
      id: 'F-103',
      name: '台南太陽能廠',
      carbonBalance: 540,
    },
  ],
  exchanges: [
    {
      id: 'EX-EU',
      name: '歐洲碳交易所',
      country: '德國',
      currency: 'EUR',
    },
    {
      id: 'EX-TW',
      name: '台灣碳權交易所',
      country: '台灣',
      currency: 'TWD',
    },
    {
      id: 'EX-SG',
      name: '新加坡氣候交易所',
      country: '新加坡',
      currency: 'SGD',
    },
  ],
  sales: [
    {
      id: 'TR-1001',
      factoryId: 'F-101',
      transactionTime: '2026-10-12 09:30',
      quantitySold: 80,
      unitPrice: 41.0,
      paymentStatus: 'received',
      exchangeId: 'EX-EU',
    },
    {
      id: 'TR-1002',
      factoryId: 'F-101',
      transactionTime: '2026-11-04 14:15',
      quantitySold: 150,
      unitPrice: 1280.0,
      paymentStatus: 'received',
      exchangeId: 'EX-TW',
    },
    {
      id: 'TR-1003',
      factoryId: 'F-101',
      transactionTime: '2026-11-28 16:40',
      quantitySold: 120,
      unitPrice: 43.5,
      paymentStatus: 'pending',
      exchangeId: 'EX-EU',
    },
    {
      id: 'TR-2001',
      factoryId: 'F-102',
      transactionTime: '2026-10-20 11:05',
      quantitySold: 65,
      unitPrice: 42.0,
      paymentStatus: 'received',
      exchangeId: 'EX-EU',
    },
    {
      id: 'TR-2002',
      factoryId: 'F-102',
      transactionTime: '2026-11-19 10:20',
      quantitySold: 90,
      unitPrice: 58.25,
      paymentStatus: 'pending',
      exchangeId: 'EX-SG',
    },
  ],
  sensors: [
    {
      id: 'S-101',
      factoryId: 'F-101',
      manufacturer: 'Siemens',
      model: 'QPA2062-CO2',
      measurementRange: '0–2,000 ppm 二氧化碳',
      notes: '安裝於主排氣管；最近一次校正為 2026 年第三季。',
    },
    {
      id: 'S-102',
      factoryId: 'F-101',
      manufacturer: 'Honeywell',
      model: 'Sensepoint XCD',
      measurementRange: '0–500 ppm 甲烷',
      notes: '周界備援監測器；等待首次遙測紀錄。',
    },
    {
      id: 'S-201',
      factoryId: 'F-102',
      manufacturer: 'ABB',
      model: 'AO2020-URAS26',
      measurementRange: '0–1,000 ppm 二氧化碳',
      notes: 'B 組裝線通風管監測器。',
    },
    {
      id: 'S-202',
      factoryId: 'F-102',
      manufacturer: 'Vaisala',
      model: 'GMP343',
      measurementRange: '0–5,000 ppm 二氧化碳',
      notes: '塗裝固化區連續監測探頭。',
    },
    {
      id: 'S-301',
      factoryId: 'F-103',
      manufacturer: 'Sensirion',
      model: 'SCD41-IND',
      measurementRange: '400–5,000 ppm 二氧化碳',
      notes: '無塵室環境基準感測器。',
    },
    {
      id: 'S-302',
      factoryId: 'F-103',
      manufacturer: 'Testo',
      model: '6651-TH',
      measurementRange: '-20–70°C／相對濕度 0–100%',
      notes: '變流器室備援監測器；目前尚無日誌紀錄。',
    },
  ],
  sensorLogs: [
    {
      id: 'LOG-101-1',
      sensorId: 'S-101',
      timestamp: '2026-11-28 08:00',
      logType: '正常',
      text: '已完成排定的零點檢查，偏差在 ±1.5 ppm 容許範圍內。',
    },
    {
      id: 'LOG-101-2',
      sensorId: 'S-101',
      timestamp: '2026-11-29 13:45',
      logType: '異常',
      text: '爐區交班期間測得排氣二氧化碳峰值 612 ppm。',
    },
    {
      id: 'LOG-101-3',
      sensorId: 'S-101',
      timestamp: '2026-12-01 07:15',
      logType: '正常',
      text: '韌體心跳訊號正常；已排定濾芯檢查。',
    },
    {
      id: 'LOG-201-1',
      sensorId: 'S-201',
      timestamp: '2026-11-22 09:10',
      logType: '正常',
      text: '已記錄通風閥維護時段，預計於 09:40 恢復正常。',
    },
    {
      id: 'LOG-201-2',
      sensorId: 'S-201',
      timestamp: '2026-11-30 16:00',
      logType: '正常',
      text: '每月漂移檢查通過，偏差為 0.4%。',
    },
    {
      id: 'LOG-202-1',
      sensorId: 'S-202',
      timestamp: '2026-11-25 11:30',
      logType: '正常',
      text: '第 418 批固化製程已完成，排放值低於門檻。',
    },
    {
      id: 'LOG-301-1',
      sensorId: 'S-301',
      timestamp: '2026-11-27 10:00',
      logType: '正常',
      text: '環境基準讀值穩定，二氧化碳濃度為 428 ppm。',
    },
  ],
  anomalies: [
    {
      id: 'E000000001',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '資料範圍',
      description: '歷史用電負載小於 400',
      resolutionStatus: 'resolved',
      logIds: [],
      handlerEmployeeIds: [],
    },
    {
      id: 'E000000002',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '資料範圍',
      description: '電壓值大於 300',
      resolutionStatus: 'resolved',
      logIds: [],
      handlerEmployeeIds: [],
    },
    {
      id: 'E000000003',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '感測器故障',
      description: 'Vaisala PTB210 感測器故障',
      resolutionStatus: 'unresolved',
      logIds: [],
      handlerEmployeeIds: [],
    },
    {
      id: 'ANM-101',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '二氧化碳排氣濃度尖峰',
      description:
        '爐區交班期間排氣濃度峰值達 612 ppm，超過 500 ppm 的正常基準。',
      resolutionStatus: 'unresolved',
      logIds: ['LOG-101-2'],
      handlerEmployeeIds: [],
    },
    {
      id: 'ANM-102',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '濾芯耗損',
      description:
        '進氣濾網檢查發現粉塵提早堆積，已訂購替換濾芯。',
      resolutionStatus: 'in-progress',
      logIds: ['LOG-101-3'],
      handlerEmployeeIds: ['E-102'],
    },
    {
      id: 'ANM-103',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '零點校正漂移',
      description:
        '排定檢查前發現零點偏移 +1.4 ppm，重新校正後已回到容許範圍。',
      resolutionStatus: 'resolved',
      logIds: ['LOG-101-1'],
      handlerEmployeeIds: ['E-101', 'USR-EMP-1'],
    },
    {
      id: 'ANM-201',
      factoryId: 'F-102',
      sensorId: 'S-201',
      type: '風閥反應延遲',
      description: '維護期間通風閥比預定時間晚 5 分鐘恢復正常。',
      resolutionStatus: 'resolved',
      logIds: ['LOG-201-1'],
      handlerEmployeeIds: ['E-201'],
    },
  ],
  employees: [
    {
      id: 'E-101',
      factoryId: 'F-101',
      name: '林美華',
      jobTitle: '廠務營運經理',
      telephone: '02-2718-4401',
      isCompanyEmployee: true,
    },
    {
      id: 'E-102',
      factoryId: 'F-101',
      name: '陳韋廷',
      jobTitle: '環境法規主管',
      telephone: '02-2718-4418',
      isCompanyEmployee: false,
    },
    {
      id: 'E-201',
      factoryId: 'F-102',
      name: '王志豪',
      jobTitle: '廠區安全工程師',
      telephone: '04-2359-7102',
      isCompanyEmployee: true,
    },
    {
      id: 'E-202',
      factoryId: 'F-102',
      name: '吳佩珊',
      jobTitle: '碳盤查專員',
      telephone: '04-2359-7115',
      isCompanyEmployee: false,
    },
    {
      id: 'E-301',
      factoryId: 'F-103',
      name: '黃佳玲',
      jobTitle: '廠區主管',
      telephone: '06-505-3209',
      isCompanyEmployee: true,
    },
  ],
};

export const PAGINATION_SAMPLE_DATASET: SampleDataset = {
  factories: [...DEFAULT_SAMPLE_DATASET.factories, ...[
  {
    "name": "分頁測試工廠 01",
    "id": "F-TEST-001",
    "carbonBalance": 500
  },
  {
    "name": "分頁測試工廠 02",
    "id": "F-TEST-002",
    "carbonBalance": 525
  },
  {
    "name": "分頁測試工廠 03",
    "id": "F-TEST-003",
    "carbonBalance": 550
  },
  {
    "name": "分頁測試工廠 04",
    "id": "F-TEST-004",
    "carbonBalance": 575
  },
  {
    "name": "分頁測試工廠 05",
    "id": "F-TEST-005",
    "carbonBalance": 600
  },
  {
    "name": "分頁測試工廠 06",
    "id": "F-TEST-006",
    "carbonBalance": 625
  },
  {
    "name": "分頁測試工廠 07",
    "id": "F-TEST-007",
    "carbonBalance": 650
  },
  {
    "name": "分頁測試工廠 08",
    "id": "F-TEST-008",
    "carbonBalance": 675
  },
  {
    "name": "分頁測試工廠 09",
    "id": "F-TEST-009",
    "carbonBalance": 700
  },
  {
    "name": "分頁測試工廠 10",
    "id": "F-TEST-010",
    "carbonBalance": 725
  },
  {
    "name": "分頁測試工廠 11",
    "id": "F-TEST-011",
    "carbonBalance": 750
  },
  {
    "name": "分頁測試工廠 12",
    "id": "F-TEST-012",
    "carbonBalance": 775
  }
]],
  sales: [...DEFAULT_SAMPLE_DATASET.sales, ...[
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-01 10:00",
    "factoryId": "F-101",
    "quantitySold": 10,
    "unitPrice": 100,
    "id": "R-TEST-01",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-02 10:00",
    "factoryId": "F-101",
    "quantitySold": 11,
    "unitPrice": 101,
    "id": "R-TEST-02",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-03 10:00",
    "factoryId": "F-101",
    "quantitySold": 12,
    "unitPrice": 102,
    "id": "R-TEST-03",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-04 10:00",
    "factoryId": "F-101",
    "quantitySold": 13,
    "unitPrice": 103,
    "id": "R-TEST-04",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-05 10:00",
    "factoryId": "F-101",
    "quantitySold": 14,
    "unitPrice": 104,
    "id": "R-TEST-05",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-06 10:00",
    "factoryId": "F-101",
    "quantitySold": 15,
    "unitPrice": 105,
    "id": "R-TEST-06",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-07 10:00",
    "factoryId": "F-101",
    "quantitySold": 16,
    "unitPrice": 106,
    "id": "R-TEST-07",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-08 10:00",
    "factoryId": "F-101",
    "quantitySold": 17,
    "unitPrice": 107,
    "id": "R-TEST-08",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-09 10:00",
    "factoryId": "F-101",
    "quantitySold": 18,
    "unitPrice": 108,
    "id": "R-TEST-09",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-10 10:00",
    "factoryId": "F-101",
    "quantitySold": 19,
    "unitPrice": 109,
    "id": "R-TEST-10",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-11 10:00",
    "factoryId": "F-101",
    "quantitySold": 20,
    "unitPrice": 110,
    "id": "R-TEST-11",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-12 10:00",
    "factoryId": "F-101",
    "quantitySold": 21,
    "unitPrice": 111,
    "id": "R-TEST-12",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-13 10:00",
    "factoryId": "F-101",
    "quantitySold": 22,
    "unitPrice": 112,
    "id": "R-TEST-13",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-14 10:00",
    "factoryId": "F-101",
    "quantitySold": 23,
    "unitPrice": 113,
    "id": "R-TEST-14",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-15 10:00",
    "factoryId": "F-101",
    "quantitySold": 24,
    "unitPrice": 114,
    "id": "R-TEST-15",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-16 10:00",
    "factoryId": "F-101",
    "quantitySold": 25,
    "unitPrice": 115,
    "id": "R-TEST-16",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-17 10:00",
    "factoryId": "F-101",
    "quantitySold": 26,
    "unitPrice": 116,
    "id": "R-TEST-17",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-18 10:00",
    "factoryId": "F-101",
    "quantitySold": 27,
    "unitPrice": 117,
    "id": "R-TEST-18",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-19 10:00",
    "factoryId": "F-101",
    "quantitySold": 28,
    "unitPrice": 118,
    "id": "R-TEST-19",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-20 10:00",
    "factoryId": "F-101",
    "quantitySold": 29,
    "unitPrice": 119,
    "id": "R-TEST-20",
    "exchangeId": "EX-TW"
  },
  {
    "paymentStatus": "received" as const,
    "transactionTime": "2026-10-21 10:00",
    "factoryId": "F-101",
    "quantitySold": 30,
    "unitPrice": 120,
    "id": "R-TEST-21",
    "exchangeId": "EX-EU"
  },
  {
    "paymentStatus": "pending" as const,
    "transactionTime": "2026-10-22 10:00",
    "factoryId": "F-101",
    "quantitySold": 31,
    "unitPrice": 121,
    "id": "R-TEST-22",
    "exchangeId": "EX-TW"
  }
]],
  sensors: [...DEFAULT_SAMPLE_DATASET.sensors, ...[
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 1",
    "id": "S-TEST-001"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 2",
    "id": "S-TEST-002"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 3",
    "id": "S-TEST-003"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 4",
    "id": "S-TEST-004"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 5",
    "id": "S-TEST-005"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 6",
    "id": "S-TEST-006"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 7",
    "id": "S-TEST-007"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 8",
    "id": "S-TEST-008"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 9",
    "id": "S-TEST-009"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 10",
    "id": "S-TEST-010"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 11",
    "id": "S-TEST-011"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 12",
    "id": "S-TEST-012"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 13",
    "id": "S-TEST-013"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 14",
    "id": "S-TEST-014"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 15",
    "id": "S-TEST-015"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 16",
    "id": "S-TEST-016"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 17",
    "id": "S-TEST-017"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 18",
    "id": "S-TEST-018"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 19",
    "id": "S-TEST-019"
  },
  {
    "notes": "用於檢查列表分頁。",
    "manufacturer": "測試儀器",
    "measurementRange": "0–100 單位",
    "factoryId": "F-101",
    "model": "感測器 20",
    "id": "S-TEST-020"
  }
]],
  sensorLogs: [...DEFAULT_SAMPLE_DATASET.sensorLogs, ...[
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-001",
    "logType": "異常",
    "text": "感測數值超出設定範圍。",
    "timestamp": "2026-12-01 00:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-002",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-02 01:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-003",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-03 02:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-004",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-04 03:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-005",
    "logType": "異常",
    "text": "感測數值超出設定範圍。",
    "timestamp": "2026-12-05 04:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-006",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-06 05:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-007",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-07 06:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-008",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-08 07:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-009",
    "logType": "異常",
    "text": "感測數值超出設定範圍。",
    "timestamp": "2026-12-09 08:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-010",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-10 09:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-011",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-11 10:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-012",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-12 11:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-013",
    "logType": "異常",
    "text": "感測數值超出設定範圍。",
    "timestamp": "2026-12-13 12:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-014",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-14 13:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-015",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-15 14:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-016",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-16 15:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-017",
    "logType": "異常",
    "text": "感測數值超出設定範圍。",
    "timestamp": "2026-12-17 16:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-018",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-18 17:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-019",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-19 18:00"
  },
  {
    "sensorId": "S-101",
    "id": "LOG-TEST-020",
    "logType": "正常",
    "text": "感測器資料回報正常。",
    "timestamp": "2026-12-20 19:00"
  }
]],
  anomalies: [...(DEFAULT_SAMPLE_DATASET.anomalies ?? []), ...[
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-001",
    "handlerEmployeeIds": [],
    "resolutionStatus": "resolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-002",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-003",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-004",
    "handlerEmployeeIds": [],
    "resolutionStatus": "resolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-005",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-006",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-007",
    "handlerEmployeeIds": [],
    "resolutionStatus": "resolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-008",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-009",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-010",
    "handlerEmployeeIds": [],
    "resolutionStatus": "resolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-011",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-012",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-013",
    "handlerEmployeeIds": [],
    "resolutionStatus": "resolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-014",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "資料範圍",
    "description": "測試讀值超出範圍",
    "id": "E-TEST-015",
    "handlerEmployeeIds": [],
    "resolutionStatus": "unresolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  },
  {
    "type": "感測器故障",
    "description": "測試感測器回報異常",
    "id": "E-TEST-016",
    "handlerEmployeeIds": [],
    "resolutionStatus": "resolved" as const,
    "logIds": [],
    "sensorId": "S-101",
    "factoryId": "F-101"
  }
]],
  employees: [...DEFAULT_SAMPLE_DATASET.employees, ...[
  {
    "name": "測試員工 01",
    "factoryId": "F-101",
    "telephone": "0900000001",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-001"
  },
  {
    "name": "測試員工 02",
    "factoryId": "F-101",
    "telephone": "0900000002",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-002"
  },
  {
    "name": "測試員工 03",
    "factoryId": "F-101",
    "telephone": "0900000003",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-003"
  },
  {
    "name": "測試員工 04",
    "factoryId": "F-101",
    "telephone": "0900000004",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-004"
  },
  {
    "name": "測試員工 05",
    "factoryId": "F-101",
    "telephone": "0900000005",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-005"
  },
  {
    "name": "測試員工 06",
    "factoryId": "F-101",
    "telephone": "0900000006",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-006"
  },
  {
    "name": "測試員工 07",
    "factoryId": "F-101",
    "telephone": "0900000007",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-007"
  },
  {
    "name": "測試員工 08",
    "factoryId": "F-101",
    "telephone": "0900000008",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-008"
  },
  {
    "name": "測試員工 09",
    "factoryId": "F-101",
    "telephone": "0900000009",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-009"
  },
  {
    "name": "測試員工 10",
    "factoryId": "F-101",
    "telephone": "0900000010",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-010"
  },
  {
    "name": "測試員工 11",
    "factoryId": "F-101",
    "telephone": "0900000011",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-011"
  },
  {
    "name": "測試員工 12",
    "factoryId": "F-101",
    "telephone": "0900000012",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-012"
  },
  {
    "name": "測試員工 13",
    "factoryId": "F-101",
    "telephone": "0900000013",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-013"
  },
  {
    "name": "測試員工 14",
    "factoryId": "F-101",
    "telephone": "0900000014",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-014"
  },
  {
    "name": "測試員工 15",
    "factoryId": "F-101",
    "telephone": "0900000015",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-015"
  },
  {
    "name": "測試員工 16",
    "factoryId": "F-101",
    "telephone": "0900000016",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-016"
  },
  {
    "name": "測試員工 17",
    "factoryId": "F-101",
    "telephone": "0900000017",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-017"
  },
  {
    "name": "測試員工 18",
    "factoryId": "F-101",
    "telephone": "0900000018",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-018"
  },
  {
    "name": "測試員工 19",
    "factoryId": "F-101",
    "telephone": "0900000019",
    "jobTitle": "設備工程師",
    "isCompanyEmployee": true,
    "id": "P-TEST-019"
  },
  {
    "name": "測試員工 20",
    "factoryId": "F-101",
    "telephone": "0900000020",
    "jobTitle": "資料管理員",
    "isCompanyEmployee": false,
    "id": "P-TEST-020"
  }
]],
  exchanges: DEFAULT_SAMPLE_DATASET.exchanges,
};
export const SECONDARY_SAMPLE_DATASET: SampleDataset = {
  factories: [
    {
      id: 'F-901',
      name: '高雄港區工廠',
      carbonBalance: 2100,
    },
    {
      id: 'F-902',
      name: '新竹潔淨實驗室',
      carbonBalance: 315,
    },
  ],
  exchanges: [
    {
      id: 'EX-JP',
      name: '日本碳市場',
      country: '日本',
      currency: 'JPY',
    },
  ],
  sales: [
    {
      id: 'TR-9001',
      factoryId: 'F-901',
      transactionTime: '2026-12-02 15:00',
      quantitySold: 240,
      unitPrice: 6450,
      paymentStatus: 'received',
      exchangeId: 'EX-JP',
    },
  ],
  sensors: [
    {
      id: 'S-901',
      factoryId: 'F-901',
      manufacturer: 'Yokogawa',
      model: 'TDLS8000',
      measurementRange: '0–10,000 ppm 二氧化碳',
      notes: '窯爐排氣管雷射分析儀。',
    },
  ],
  sensorLogs: [
    {
      id: 'LOG-901-1',
      sensorId: 'S-901',
      timestamp: '2026-12-03 08:30',
      logType: '正常',
      text: '例行清潔後已確認光學校準正常。',
    },
  ],
  anomalies: [
    {
      id: 'ANM-901',
      factoryId: 'F-901',
      sensorId: 'S-901',
      type: '光學校準漂移',
      description: '窯爐例行清潔後發現雷射路徑衰減。',
      resolutionStatus: 'unresolved',
      logIds: ['LOG-901-1'],
      handlerEmployeeIds: ['E-901'],
    },
  ],
  employees: [
    {
      id: 'E-901',
      factoryId: 'F-901',
      name: '張育誠',
      jobTitle: '工廠主管',
      telephone: '07-812-9001',
      isCompanyEmployee: true,
    },
    {
      id: 'E-902',
      factoryId: 'F-902',
      name: '蔡怡君',
      jobTitle: '實驗室營運主管',
      telephone: '03-577-2204',
      isCompanyEmployee: false,
    },
  ],
};




