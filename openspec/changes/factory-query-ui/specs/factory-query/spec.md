## Purpose

A manager can compare carbon balances and examine the sale records for one factory. The manager can also examine the related exchanges, sensors, sensor logs, and employees. The first version uses sample data to test this sequence.

## ADDED Requirements

### Requirement: Factory list and sale summary

The carbon balance is the remaining carbon allowance in the factory record. The home page MUST show one entry for each factory. Each entry MUST show the factory name and its carbon balance. For the sale with the latest transaction time, the entry MUST show the sale date and the quantity sold.

#### Scenario: Compare two factories

- **WHEN** Factory A has a carbon balance of 100 and the quantity in its latest sale is 20. Factory B has no sale records.
- **THEN** The entry for Factory A shows 100, the date of that sale, and a quantity of 20. The entry for Factory B shows its own carbon balance and a message that it has no sale records.

### Requirement: Sale records for the selected factory

When the manager selects a factory, the system MUST open the sale records for that factory directly. Each record MUST show the transaction time, exchange, quantity sold, unit price, currency, and payment status. Each record describes a sale that has already occurred. The manager has read-only access.

#### Scenario: Filter sale records by exchange

- **WHEN** Factory A and Factory B both have sales at Exchange X. The manager selects Factory A and then selects Exchange X.
- **THEN** The list shows only sales by Factory A at Exchange X. If the manager selects all exchanges, the list shows all sales by Factory A. Text identifies each payment as pending or received.

#### Scenario: Open exchange details

- **WHEN** The manager selects the exchange in a sale record.
- **THEN** The page shows the exchange name, country, and currency. The manager can go back to the sale records for the same factory.

#### Scenario: Select a factory with no sale records

- **WHEN** The manager selects a factory that has no sale records.
- **THEN** The sale records page shows the factory name and a message that there are no sale records. The manager can still examine the sensors and employees for that factory.

### Requirement: Sensors, logs, and employees for the selected factory

When the manager changes tabs, the system MUST keep the same factory selected. The manager can select a sensor by its identifier (ID) in the sensor list for that factory. The sensor details show the manufacturer, model, measurement range, and notes. The manager can open the log for that sensor.

#### Scenario: Open a sensor log

- **WHEN** The manager opens the sensors tab from the sale records for Factory A, selects sensor S1, and opens its log.
- **THEN** The list contains only sensors at Factory A. The details show sensor S1. The log shows the time and text of each entry for S1. If S1 has no log entries, the page shows a message that the log is empty.

#### Scenario: Open the employee list

- **WHEN** The manager opens the employees tab.
- **THEN** The list shows the name, job title, and telephone number of each employee at the selected factory. The manager can go back to the factory list to select a different factory.

### Requirement: Read-only source of sample data

The front end MUST identify the data as sample data. Each page MUST get its data through a read-only query interface that permits a change of data source. Acceptance checks MUST be possible without a back-end service.

#### Scenario: Change the data source

- **WHEN** A test data source supplies different factories and sale records through the same query interface.
- **THEN** The same pages show the new data. Reading the pages, filtering records, and changing tabs do not write sale records or change a carbon balance.
