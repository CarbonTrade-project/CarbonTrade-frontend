## Context

```mermaid
flowchart LR
  A["Read-only query interface"] -->|"Factory, carbon balance, latest sale"| B["Factory list"]
  B -->|"Selected factory ID"| C["Queries for one factory"]
  C -->|"Exchange or sensor ID"| D["Details and navigation"]
```

The React entry point still uses the Vite template. The [Option B prototype](../../../prototype.html?variant=B) shows the sequence of pages. The [entity relationship diagram](../../../refer/smart_building_ERD.drawio.png) defines the fields. The building identifier in the diagram serves as the factory identifier (ID) in a factory query.

## Goals / Non-Goals

The manager starts with one factory. The front end controls the selection of data, the tabs, and the filters. Later integration work covers HTTP addresses, authentication, database migration, and operations that write sale records.

## Decisions

### Read-only query interface

The model defines an asynchronous query interface. The sample data source supplies the results. The table specifies the data that each query needs. During implementation, the developers can select the method names and the format for data transfer.

| Query and input | Result |
|---|---|
| List all factories | Factory ID, name, carbon balance, and latest sale summary. The summary is null if there are no sales. |
| Get sale records by factory ID | Transaction time, quantity sold, unit price, payment status, and exchange reference for each sale at that factory |
| Get exchange details by exchange reference | Exchange name, country, and currency |
| Get sensors by factory ID | Sensors at that factory and their detail fields |
| Get a sensor log by factory ID and sensor ID | Log entries for that sensor |
| Get employees by factory ID | Employee ID, name, job title, and telephone number |

When the manager selects a factory or a tab, the controller calls the model. The view shows the query state: loading, data available, empty result, or read failure. When the manager selects a different factory, the controller removes the previous filter. A late response for the previous factory cannot replace the data for the selected factory.

A future API data source maps the fields from the API to the query results. Pages get data only through the query interface. This keeps sample data and the HTTP response format separate from the pages.

### Factory list

Use a white background, clear column lines, aligned numbers, and consistent heading levels for the minimalist International Style design. Group entries by factory. Below each factory name, show the carbon balance and the latest sale summary. Use text for status. Read the payment status and the carbon balance from their separate fields.

### Queries for one factory

Option B has seven proposed pages. The sale records, sensors, and employees tabs all apply to the selected factory. Use React and npm. Keep the model, view, and controller responsibilities separate. Give each page its own folder. Keep components such as the summary card, sale records table, and filter with the page that uses them.

| Page | Content and navigation |
|---|---|
| Factory list | Select a factory to open its sale records directly. |
| Sale records | Show the factory name and tabs above the exchange filter and sale records table. |
| Exchange details | Open the exchange from a sale record to see its country and currency. |
| Sensor list | Find a sensor by ID and open its details. |
| Sensor details | Show the model, measurement range, and notes. Give access to the sensor log. |
| Sensor log | Show the time and text of each entry for the selected sensor. |
| Employee list | Find employees at the selected factory and their telephone numbers. |

### Details and navigation

The exchange details page keeps the ID of the factory that the manager came from. The sensor log keeps the factory ID and the sensor ID. If an ID has no matching record, show a message that the record does not exist. Give the manager a link to the previous page.

## Risks / Trade-offs

- Use sample data for at least two factories with sales at the same exchange. Include a separate factory with no sales. These cases show whether the pages keep factory records separate and handle an empty result.
- The back-end contract will specify the unit for carbon allowances and the API fields. Use the label “unit” for sample quantities. Show prices in the currency of the exchange. Do not calculate the carbon balance, deduct sales from it, or convert it to a different unit.
