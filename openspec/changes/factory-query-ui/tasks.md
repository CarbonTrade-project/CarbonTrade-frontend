## 1. Read-only data source

- [x] 1.1 Create the asynchronous query interface and the sample data source. Test factory selection with two factories that share an exchange. Include a factory with no sales.
- [x] 1.2 Supply a second data set through the same query interface. Make sure that the pages show the new data. Make sure that the pages show different messages for a read failure and an empty result.

## 2. Factory list and sale records

- [x] 2.1 Create the factory list. Compare the carbon balance on the page with the value from the data source. Examine the latest sale summary and the message for a factory with no sales.
- [x] 2.2 Open the sale records directly after factory selection. Add the exchange filter and the exchange details page. Make sure that the filter excludes sales by other factories at the same exchange.
- [x] 2.3 Examine the quantity sold, the currency of the unit price, and the payment status text. Go back to the factory list. Make sure that the carbon balance is still equal to the value from the data source.

## 3. Sensors, employees, and acceptance checks

- [x] 3.1 Connect the sensor list, sensor details, and sensor log. Examine the entries for the selected sensor. Examine the message for an empty log.
- [x] 3.2 Create the employee list. Make sure that the selected factory stays the same when the manager changes tabs. After a change of factory, make sure that the list shows employees at the new factory.
- [x] 3.3 Run the type check. Build the application. Open all seven pages in a browser. Test the response to a late query result after a change of factory. Test the response to an invalid ID.
