import type { FactoryQueryService } from '../model/queryInterface';

export function createFailingQueryService(
  failureMessage = '無法讀取範例資料來源。',
  sourceLabel = '範例資料（模擬讀取失敗）',
): FactoryQueryService {
  const fail = async <T,>(): Promise<T> => {
    throw new Error(failureMessage);
  };

  return {
    sourceLabel,
    isSampleData: true,
    listFactories: () => fail(),
    createFactory: () => fail(),
    getFactoryById: () => fail(),
    getSaleRecordsByFactory: () => fail(),
    getExchangeById: () => fail(),
    getSensorsByFactory: () => fail(),
    getSensorById: () => fail(),
    getSensorLog: () => fail(),
    getAnomaliesBySensor: () => fail(),
    getEmployeesByFactory: () => fail(),
    createSensor: () => fail(),
    updateSensor: () => fail(),
    deleteSensor: () => fail(),
    createSensorLog: () => fail(),
    updateSensorLog: () => fail(),
    createAnomaly: () => fail(),
    updateAnomaly: () => fail(),
    createEmployee: () => fail(),
    updateEmployee: () => fail(),
    deleteEmployee: () => fail(),
  };
}
