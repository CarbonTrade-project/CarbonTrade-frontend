# employee-management Specification

## Purpose

Enable Factory Owners to manage employee records in their owned factories—including editing contact details, managing whether each person is an internal company employee, adding employees, and removing employees—while keeping these management controls unavailable to Employees.

## Requirements

### Requirement: Employee records track company-employee affiliation
Every factory employee record SHALL include an `isCompanyEmployee` boolean flag indicating whether the individual is an internal company employee or external personnel, and the employee table SHALL clearly display this status.

#### Scenario: Display company-employee status in the employee table
- **WHEN** an authorized user views the Employees tab for a factory
- **THEN** each row clearly displays whether the employee is an internal company employee or external personnel alongside their ID, name, job title, and telephone

### Requirement: Factory Owner can edit employee details and company-employee status
The Factory Owner of a factory SHALL be able to edit an existing employee's name, job title, telephone number, and `isCompanyEmployee` status on their owned factory's Employees page.

#### Scenario: Owner edits an employee's job title and company-employee flag
- **WHEN** the Factory Owner of `F-101` selects Edit on an employee row in `F-101`, changes the job title and toggles `isCompanyEmployee` from internal to external (or vice versa), and saves
- **THEN** the updated employee information and company-employee badge are persisted and immediately reflected in the employee table

#### Scenario: Reject empty required employee fields
- **WHEN** the Factory Owner clears the employee name, job title, or telephone and attempts to save
- **THEN** the system rejects the update with a validation error and retains the previous record

### Requirement: Factory Owner can create, add, and remove employees in their owned factory
The Factory Owner of a factory SHALL be able to add registered Employee accounts to their factory, create/edit direct employee records with `isCompanyEmployee` status, and remove employees from their factory.

#### Scenario: Owner removes an employee from their factory
- **WHEN** the Factory Owner of `F-101` triggers Remove on an employee in `F-101`
- **THEN** that employee is removed from `F-101`'s employee table and, if tied to an Employee user account, loses internal access to `F-101`

### Requirement: Employees cannot manage factory employee records
An Employee assigned to a factory MUST NOT see employee add, edit, company-status toggle, or remove controls and MUST be rejected by the service layer if attempting to mutate employee records.

#### Scenario: Assigned employee views Employees page
- **WHEN** an Employee assigned to `F-101` opens `F-101`'s Employees tab
- **THEN** the employee table renders normally in read-only mode without any Add, Edit, or Remove controls
