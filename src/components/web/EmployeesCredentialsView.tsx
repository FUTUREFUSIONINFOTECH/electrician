import React, { useState } from 'react';
import { KeyRound, UserPlus } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { ServiceCategoryName } from '../../types/system';
import { StatusText } from '../shared/StatusText';

export const EmployeesCredentialsView: React.FC = () => {
  const { state, addEmployee, setPlatformView } = useSystem();
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    role: 'Electrical Technician',
    specialty: 'Electrical' as ServiceCategoryName,
    phone: '',
    branchCity: 'Chennai',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.username.trim() || !form.password.trim()) return;
    addEmployee(form);
    setShowAddModal(false);
    setForm({
      name: '',
      username: '',
      password: '',
      role: 'Electrical Technician',
      specialty: 'Electrical',
      phone: '',
      branchCity: 'Chennai',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Field Employees & Mobile App Login Credentials
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin registers technicians and issues their username & password for the Field
            Employee Android App.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlatformView('employee_app')}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            Test Login in Employee App
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Employee & Issue Login</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2.5 px-4 font-medium">Employee ID</th>
                <th className="py-2.5 px-4 font-medium">Technician Name & Role</th>
                <th className="py-2.5 px-4 font-medium">Division / Branch</th>
                <th className="py-2.5 px-4 font-medium">App Username</th>
                <th className="py-2.5 px-4 font-medium">Issued Password</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium text-right">Jobs Done</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                    {emp.id}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{emp.name}</p>
                    <p className="text-slate-500">
                      {emp.role} · {emp.phone}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    {emp.specialty} · {emp.branchCity}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-blue-700">
                    {emp.username}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">{emp.password}</td>
                  <td className="py-3 px-4">
                    <StatusText status={emp.status} />
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {emp.completedJobsCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-700" />
              <span>Register Field Technician & Issue Credentials</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Karthik Velan"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">App Username</label>
                <input
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="e.g. karthik"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">App Password</label>
                <input
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="e.g. emp@106"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Specialty Division</label>
                <select
                  value={form.specialty}
                  onChange={(e) =>
                    setForm({ ...form, specialty: e.target.value as ServiceCategoryName })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Electrical">Electrical</option>
                  <option value="Lift">Lift</option>
                  <option value="Inverter">Inverter</option>
                  <option value="Plumbing">Plumbing</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Branch City</label>
                <select
                  value={form.branchCity}
                  onChange={(e) => setForm({ ...form, branchCity: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Madurai">Madurai</option>
                  <option value="Tiruchirappalli">Tiruchirappalli</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Designation / Role</label>
                <input
                  required
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Phone Number</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98400 00000"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg"
              >
                Create & Issue Credentials
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
