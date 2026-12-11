import { useMemo, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useQueryService } from '../../model/queryServiceContext';
import type { FactorySummary, QueryState, SaleRecord } from '../../model/types';

export interface ExchangeOption {
  readonly id: string;
  readonly name: string;
}

export interface SaleRecordsPageData {
  readonly factory: FactorySummary;
  readonly sales: readonly SaleRecord[];
}

export interface SaleRecordsControllerResult {
  readonly queryState: QueryState<SaleRecordsPageData>;
  readonly selectedExchangeId: string;
  readonly setSelectedExchangeId: (exchangeId: string) => void;
  readonly exchangeOptions: readonly ExchangeOption[];
  readonly filteredSales: readonly SaleRecord[];
}

export function useSaleRecordsController(
  factoryId: string,
): SaleRecordsControllerResult {
  const queryService = useQueryService();
  const [filterState, setFilterState] = useState<{
    readonly factoryId: string;
    readonly exchangeId: string;
  }>({
    factoryId,
    exchangeId: '',
  });

  // Automatically clears the previous exchange filter when factoryId changes.
  const selectedExchangeId =
    filterState.factoryId === factoryId ? filterState.exchangeId : '';

  const setSelectedExchangeId = (exchangeId: string) => {
    setFilterState({ factoryId, exchangeId });
  };

  const queryState = useAsyncQuery<SaleRecordsPageData>(
    queryService,
    `sale-records:${factoryId}`,
    async () => {
      const [factory, sales] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getSaleRecordsByFactory(factoryId),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `Factory "${factoryId}" does not exist.`,
        };
      }

      return {
        status: 'ready',
        data: { factory, sales },
      };
    },
  );

  const sales = useMemo<readonly SaleRecord[]>(
    () => (queryState.status === 'ready' ? queryState.data.sales : []),
    [queryState],
  );

  const exchangeOptions = useMemo<readonly ExchangeOption[]>(() => {
    const map = new Map<string, string>();
    for (const sale of sales) {
      if (!map.has(sale.exchangeId)) {
        map.set(sale.exchangeId, sale.exchangeName);
      }
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sales]);

  const filteredSales = useMemo<readonly SaleRecord[]>(() => {
    if (selectedExchangeId === '') {
      return sales;
    }
    return sales.filter((sale) => sale.exchangeId === selectedExchangeId);
  }, [sales, selectedExchangeId]);

  return {
    queryState,
    selectedExchangeId,
    setSelectedExchangeId,
    exchangeOptions,
    filteredSales,
  };
}
