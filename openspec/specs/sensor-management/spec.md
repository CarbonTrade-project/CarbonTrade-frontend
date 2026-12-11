# sensor-management Specification

## Purpose

Allow Factory Owners to add new sensors, adjust existing sensor metadata, and remove sensors for factories they own, while restricting sensor configuration changes from Employees and owners of other factories.

## Requirements

### Requirement: Factory Owner can create a new sensor in their owned factory
The Factory Owner of a factory SHALL be able to add a new sensor record with a unique sensor ID, manufacturer, model, measurement range, and optional notes from that factory's Sensors page.

#### Scenario: Owner creates a new sensor
- **WHEN** the Factory Owner of `F-101` opens the Sensors tab for `F-101`, fills in sensor ID `S-109`, manufacturer, model, measurement range, and notes, and submits the form
- **THEN** sensor `S-109` is created under `F-101` and immediately appears in `F-101`'s sensor list

#### Scenario: Reject duplicate sensor ID
- **WHEN** the Factory Owner attempts to create a sensor using an ID that already exists in that factory
- **THEN** creation fails with a clear validation error and does not overwrite the existing sensor

### Requirement: Factory Owner can adjust existing sensor details
The Factory Owner of a factory SHALL be able to edit an existing sensor's manufacturer, model, measurement range, and notes from the Sensor Details page (or Sensors list), and optionally remove a sensor from their owned factory.

#### Scenario: Owner edits an existing sensor
- **WHEN** the Factory Owner of `F-101` opens sensor `S-101`'s details page, switches to edit mode, modifies its measurement range and notes, and saves
- **THEN** the updated sensor metadata is saved and immediately displayed on both the Sensor Details page and the Sensors list

#### Scenario: Owner deletes a sensor from their factory
- **WHEN** the Factory Owner of `F-101` confirms deletion of a sensor in `F-101`
- **THEN** the sensor is removed from `F-101`'s sensor list

### Requirement: Employees cannot create, edit, or delete sensors
An Employee assigned to a factory MUST NOT see sensor creation, editing, or deletion controls and MUST be rejected by the service layer if attempting to mutate sensor records.

#### Scenario: Assigned employee views Sensors page and Sensor Details page
- **WHEN** an Employee assigned to `F-101` opens `F-101`'s Sensors tab and opens sensor `S-101`'s details page
- **THEN** the sensor list and details render normally, but no Add Sensor, Edit Sensor, or Delete Sensor controls are displayed
