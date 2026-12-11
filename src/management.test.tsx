import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { createConfiguredFactoryQueryService } from './dev-api/createDevQueryService';
import { App } from './App';
import { createEmployeeMembershipStore } from './model/membershipStore';
import { createSampleAuthService } from './dev-api/sampleAuthService';

function setupServices() {
  const membershipStore = createEmployeeMembershipStore();
  const queryService = createConfiguredFactoryQueryService({
    mode: 'mock',
    membershipStore,
  });
  const authService = createSampleAuthService({
    membershipStore,
    persistSession: false,
  });
  return { membershipStore, queryService, authService };
}

async function signInAs(
  user: ReturnType<typeof userEvent.setup>,
  username: string,
) {
  const accountNav = screen.getByRole('navigation', {
    name: 'Account navigation',
  });
  await user.click(within(accountNav).getByRole('link', { name: 'Sign in' }));
  await user.type(await screen.findByLabelText('Username'), username);
  await user.type(screen.getByLabelText('Password'), 'demo123');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  await screen.findByTestId('auth-user-bar');
}

describe('Factory Data Management UI', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  it('lets an assigned Employee create/edit sensor logs and resolve anomalies, while hiding sensor & employee CRUD controls', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupServices();

    render(<App queryService={queryService} authService={authService} />);
    await signInAs(user, 'emp1');

    // Open F-101 -> Sensors: Employee does NOT see Add Sensor form
    await user.click(
      await screen.findByRole('link', { name: 'North Harbor Plant' }),
    );
    await user.click(await screen.findByRole('link', { name: 'Sensors' }));
    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(
      screen.queryByRole('form', { name: 'Add sensor' }),
    ).not.toBeInTheDocument();

    // Open S-101 details: Employee does NOT see Edit or Delete sensor controls
    await user.click(screen.getByRole('link', { name: 'S-101' }));
    expect(
      await screen.findByRole('heading', { name: 'S-101' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Edit sensor' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Delete sensor' }),
    ).not.toBeInTheDocument();

    // Open S-101 Log: Employee can create a new log entry and reject empty log text
    await user.click(screen.getByRole('link', { name: /Open sensor log/i }));
    expect(
      await screen.findByTestId('sensor-log-row-LOG-101-1'),
    ).toBeInTheDocument();

    const addLogForm = screen.getByRole('form', {
      name: 'Add sensor log entry',
    });
    await user.click(
      within(addLogForm).getByRole('button', { name: 'Add log entry' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Log text is required/i,
    );

    await user.type(
      within(addLogForm).getByLabelText('Log entry'),
      'Employee routine stack verification passed.',
    );
    await user.click(
      within(addLogForm).getByRole('button', { name: 'Add log entry' }),
    );
    expect(
      await screen.findByText('Employee routine stack verification passed.'),
    ).toBeInTheDocument();

    // Edit an existing log entry
    const logRow = screen.getByTestId('sensor-log-row-LOG-101-1');
    await user.click(within(logRow).getByRole('button', { name: /Edit/i }));
    const editTextInput = screen.getByLabelText('Edit log text for LOG-101-1');
    await user.clear(editTextInput);
    await user.type(editTextInput, 'Updated zero-point calibration log.');
    await user.click(within(logRow).getByRole('button', { name: 'Save' }));
    expect(
      await screen.findByText('Updated zero-point calibration log.'),
    ).toBeInTheDocument();

    // Seeded anomalies are visible; Employee confirms ANM-101 resolved and gets recorded as handler
    const anomalyRow = screen.getByTestId('anomaly-row-ANM-101');
    expect(within(anomalyRow).getByText('CO2 Exhaust Spike')).toBeInTheDocument();
    expect(
      within(anomalyRow).getByText('Unresolved', { selector: 'span' }),
    ).toBeInTheDocument();

    await user.click(
      within(anomalyRow).getByRole('button', { name: 'Confirm resolved' }),
    );
    const updatedAnomalyRow = await screen.findByTestId('anomaly-row-ANM-101');
    expect(
      within(updatedAnomalyRow).getByText('Resolved', { selector: 'span' }),
    ).toBeInTheDocument();
    expect(within(updatedAnomalyRow).getByText(/USR-EMP-1/)).toBeInTheDocument();

    // Employee visits Employees tab -> read-only, displays Company affiliation, no Edit/Remove/Add controls
    await user.click(screen.getByRole('link', { name: /Back to sensor/i }));
    await user.click(screen.getByRole('link', { name: /Back to North Harbor/i }));
    await user.click(await screen.findByRole('link', { name: 'Employees' }));
    const empTable = await screen.findByRole('table', { name: 'Employees' });
    expect(within(empTable).getByText('Company employee')).toBeInTheDocument();
    expect(within(empTable).getByText('External personnel')).toBeInTheDocument();
    expect(
      within(empTable).queryByRole('button', { name: /Edit/i }),
    ).not.toBeInTheDocument();
    expect(
      within(empTable).queryByRole('button', { name: /Remove/i }),
    ).not.toBeInTheDocument();
  });

  it('lets a Factory Owner create/edit/delete sensors, report anomalies, and edit/toggle/remove employees', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupServices();

    render(<App queryService={queryService} authService={authService} />);
    await signInAs(user, 'owner1');

    // Open F-101 -> Sensors: Owner creates a new sensor and duplicate ID is rejected
    await user.click(
      await screen.findByRole('link', { name: 'North Harbor Plant' }),
    );
    await user.click(await screen.findByRole('link', { name: 'Sensors' }));
    const addSensorForm = await screen.findByRole('form', {
      name: 'Add sensor',
    });

    await user.type(within(addSensorForm).getByLabelText('Sensor ID'), 'S-109');
    await user.type(
      within(addSensorForm).getByLabelText('Manufacturer'),
      'Yokogawa',
    );
    await user.type(within(addSensorForm).getByLabelText('Model'), 'TDLS8000');
    await user.type(
      within(addSensorForm).getByLabelText('Measurement range'),
      '0–5,000 ppm CO2',
    );
    await user.type(
      within(addSensorForm).getByLabelText(/Notes/i),
      'Backup stack analyzer',
    );
    await user.click(
      within(addSensorForm).getByRole('button', { name: 'Add sensor' }),
    );
    expect(await screen.findByTestId('sensor-row-S-109')).toBeInTheDocument();

    // Duplicate ID rejected
    const dupSensorForm = await screen.findByRole('form', {
      name: 'Add sensor',
    });
    await user.type(within(dupSensorForm).getByLabelText('Sensor ID'), 'S-109');
    await user.type(
      within(dupSensorForm).getByLabelText('Manufacturer'),
      'Yokogawa',
    );
    await user.type(within(dupSensorForm).getByLabelText('Model'), 'TDLS8000');
    await user.type(
      within(dupSensorForm).getByLabelText('Measurement range'),
      '0–5,000 ppm CO2',
    );
    await user.click(
      within(dupSensorForm).getByRole('button', { name: 'Add sensor' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /already exists/i,
    );

    // Owner opens S-109 details, edits metadata, then deletes S-109
    await user.click(screen.getByRole('link', { name: 'S-109' }));
    await user.click(
      await screen.findByRole('button', { name: 'Edit sensor' }),
    );
    const editRange = screen.getByLabelText('Measurement range');
    await user.clear(editRange);
    await user.type(editRange, '0–10,000 ppm CO2');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('0–10,000 ppm CO2')).toBeInTheDocument();

    // Owner opens S-109 log and creates a new anomaly
    await user.click(screen.getByRole('link', { name: /Open sensor log/i }));
    const anomalyForm = await screen.findByRole('form', {
      name: 'Report new anomaly',
    });
    await user.type(
      within(anomalyForm).getByLabelText('Anomaly type'),
      'Power Brownout',
    );
    await user.type(
      within(anomalyForm).getByLabelText('Description'),
      'Brief voltage sag logged on stack bus.',
    );
    await user.click(
      within(anomalyForm).getByRole('button', { name: 'Record anomaly' }),
    );
    expect(await screen.findByText('Power Brownout')).toBeInTheDocument();

    // Return to S-109 details and delete sensor
    await user.click(screen.getByRole('link', { name: /Back to sensor S-109/i }));
    await user.click(
      await screen.findByRole('button', { name: 'Delete sensor' }),
    );
    await user.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-109')).not.toBeInTheDocument();

    // Owner manages Employees: edits E-102 job title & toggles isCompanyEmployee, then removes E-102
    await user.click(screen.getByRole('link', { name: 'Employees' }));
    const empRow = await screen.findByTestId('employee-row-E-102');
    expect(within(empRow).getByText('External personnel')).toBeInTheDocument();

    await user.click(
      within(empRow).getByRole('button', { name: /Edit Chen Wei-Ting/i }),
    );
    const titleInput = screen.getByLabelText('Edit job title for E-102');
    await user.clear(titleInput);
    await user.type(titleInput, 'Chief Compliance Officer');
    await user.click(screen.getByLabelText('Company employee for E-102'));
    await user.click(within(empRow).getByRole('button', { name: 'Save' }));

    const updatedEmpRow = await screen.findByTestId('employee-row-E-102');
    expect(
      within(updatedEmpRow).getByText('Chief Compliance Officer'),
    ).toBeInTheDocument();
    expect(
      within(updatedEmpRow).getByText('Company employee'),
    ).toBeInTheDocument();

    await user.click(
      within(updatedEmpRow).getByRole('button', { name: /Remove Chen Wei-Ting/i }),
    );
    expect(
      screen.queryByTestId('employee-row-E-102'),
    ).not.toBeInTheDocument();
  });
});
