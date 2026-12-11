import type { EmployeeRecord } from '../../model/types';

export interface EmployeeTableProps {
  readonly employees: readonly EmployeeRecord[];
}

export function EmployeeTable({ employees }: EmployeeTableProps) {
  return (
    <div className="table-wrap">
      <table className="data-table" aria-label="Employees">
        <thead>
          <tr>
            <th scope="col">Employee ID</th>
            <th scope="col">Name</th>
            <th scope="col">Job title</th>
            <th scope="col">Telephone</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id} data-testid={`employee-row-${employee.id}`}>
              <td className="numeric">{employee.id}</td>
              <td>{employee.name}</td>
              <td>{employee.jobTitle}</td>
              <td className="numeric">{employee.telephone}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
