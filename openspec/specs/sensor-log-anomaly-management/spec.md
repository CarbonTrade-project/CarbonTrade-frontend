# sensor-log-anomaly-management Specification

## Purpose

Enable authorized factory Employees and Factory Owners to create and edit sensor log entries, inspect anomaly records discovered from logs, and confirm or update anomaly resolution status along with the handling employee.

## Requirements

### Requirement: Authorized staff can create and edit sensor log entries
An Employee assigned to a factory or the Factory Owner of that factory SHALL be able to add new log entries and edit existing log entries on a sensor's log page. Unauthorized users MUST NOT see log editing controls or be permitted to mutate sensor logs.

#### Scenario: Assigned employee adds a new sensor log entry
- **WHEN** an Employee assigned to factory `F-101` opens the log page for sensor `S-101`, enters a timestamp and log text, and submits the new log form
- **THEN** the new log entry is saved and immediately displayed in the sensor log table

#### Scenario: Authorized user edits an existing sensor log entry
- **WHEN** an Employee assigned to `F-101` or the Factory Owner of `F-101` selects Edit on an existing log entry, updates the log content, and saves
- **THEN** the updated log content is persisted and reflected immediately in the sensor log table

#### Scenario: Reject empty log content
- **WHEN** an authorized user attempts to create or save a sensor log entry with empty log text
- **THEN** the system rejects the submission with a clear validation error and preserves the existing log records

### Requirement: Seeded anomaly test data linked to sensor logs
The system SHALL provide realistic sample anomaly records linked to sensor logs (`id`, `type`, `description`, `resolutionStatus`, `logIds`, and `handlerEmployeeIds`) so that anomaly detection and resolution workflows can be verified without a live back-end.

#### Scenario: Display anomalies discovered from sensor logs
- **WHEN** an authorized Employee or Factory Owner opens a sensor log page that has associated anomalies
- **THEN** the page displays each anomaly's ID, type, description, linked log IDs, current resolution status (`unresolved`, `in-progress`, or `resolved`), and handling employee(s)

### Requirement: Authorized staff can create, edit, and confirm anomaly resolution
An Employee assigned to a factory or the Factory Owner of that factory SHALL be able to record a new anomaly from a sensor log, update anomaly details, and confirm whether the anomaly has been resolved while recording the handling employee.

#### Scenario: Employee confirms an unresolved anomaly is resolved
- **WHEN** an Employee assigned to `F-101` views an `unresolved` anomaly on sensor `S-101`'s log page and updates its resolution status to `resolved`
- **THEN** the anomaly's resolution status changes to `resolved` and the current employee is recorded among its handling employees

#### Scenario: Factory Owner creates a new anomaly linked to a log entry
- **WHEN** the Factory Owner of `F-101` submits a new anomaly with a type, description, and linked log entry on sensor `S-101`'s log page
- **THEN** the anomaly is created with initial status `unresolved` and immediately appears in the anomaly list for that sensor

#### Scenario: Employee updates anomaly status to in-progress
- **WHEN** an authorized Employee marks an `unresolved` anomaly as `in-progress`
- **THEN** the anomaly's status updates to `in-progress` and persists across subsequent views of that sensor's log page
