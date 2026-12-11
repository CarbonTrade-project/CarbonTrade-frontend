## Why

A manager needs to select a factory to see its carbon balance, sale records, sensors, and employee contact details. Sample data lets the manager review the pages and their sequence before the API contract is available.

## What Changes

- The home page lists factories. Each entry shows the carbon balance and a summary of the latest sale.
- Factory selection opens the sale records. The manager can change to the sensors tab or the employees tab for the same factory.
- A sale record gives access to exchange details. A sensor gives access to its log.
- A read-only query interface supplies sample data. A future API can supply data through the same interface.

Sale execution, sale entry, payment updates, database development, and back-end development are outside the scope of this version.

## Capabilities

### New Capabilities

- `factory-query` covers read-only queries for a selected factory, the query interface, and acceptance of the pages.

### Modified Capabilities

None.

## Impact

The planned implementation uses React, TypeScript, Vite, and npm. This delivery contains the specification. For the page references, see the [original requirements](../../../promote.md) and the [Option B prototype](../../../prototype.html?variant=B).
