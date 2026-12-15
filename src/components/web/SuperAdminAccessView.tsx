import React, { useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  ShieldCheck,
  Smartphone,
  UserPlus,
  Users,
} from 'lucide-react';
import { DEFAULT_DEPARTMENT_MODULES } from '../../data/seedData';
import { useSystem } from '../../context/SystemContext';
import { WebModuleId, WebRole } from '../../types/system';

const MODULE_OPTIONS: { id: WebModuleId; label: string; group: string }[] = [
  { id: 'overview', label: 'Executive / Dept Dashboard', group: 'Core' },
  { id: 'admin_control', label: 'Admin Control & Rates', group: 'Admin' },
  { id: 'enquiries_bookings', label: 'Enquiries & Service Jobs', group: 'Admin' },
  { id: 'customers_builders', label: 'Builders & Clients', group: 'Admin' },
  { id: 'employees', label: 'Field Employees & Logins', group: 'Admin' },
  { id: 'procurement_overview', label: 'Purchase Dashboard', group: 'Purchase' },
  { id: 'procurement_requests', label: 'Requests & RFQ Matrix', group: 'Purchase' },
  { id: 'procurement_pos', label: 'Purchase Orders & GRN', group: 'Purchase' },
  { id: 'procurement_catalogue', label: 'Product Catalogue & Stock', group: 'Purchase' },
  { id: 'procurement_suppliers', label: 'Approved Suppliers', group: 'Purchase' },
  { id: 'procurement_local_bills', label: 'Local Shop Bills & Payables', group: 'Purchase' },
  { id: 'accounts', label: 'Accounts, GST & Ledger', group: 'Accounts' },
];

export const SuperAdminAccessView: React.FC = () => {
  const { state, createWebDepartmentUser, updateWebDepartmentUser, setPlatformView } =
    useSystem();

  const [role, setRole] = useState<Exclude<WebRole, 'super_admin'>>('admin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [allowedModules, setAllowedModules] = useState<WebModuleId[]>(
    DEFAULT_DEPARTMENT_MODULES.admin
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const handleRoleChange = (nextRole: Exclude<WebRole, 'super_admin'>) => {
    setRole(nextRole);
    setAllowedModules(DEFAULT_DEPARTMENT_MODULES[nextRole]);
  };

  const toggleFormModule = (modId: WebModuleId) => {
    setAllowedModules((prev) =>
      prev.includes(modId) ? prev.filter((m) => m !== modId) : [...prev, modId]
    );
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = createWebDepartmentUser({
      name,
      email,
      phone,
      username,
      password,
      role,
      allowedModules,
    });
    if (!res.ok) {
      setFormError(res.error || 'Could not create department account.');
      return;
    }
    setName('');
    setEmail('');
    setPhone('');
    setUsername('');
    setPassword('');
  };

  const toggleUserModule = (userId: string, currentModules: WebModuleId[], modId: WebModuleId) => {
    const next = currentModules.includes(modId)
      ? currentModules.filter((m) => m !== modId)
      : [...currentModules, modId];
    updateWebDepartmentUser(userId, { allowedModules: next });
  };

  return (
    <div className="space-y-6">
      {/* Super Admin Master Account Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-brand text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Super Admin Authority & Department Access Control
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">
                MASTER OWNER
              </span>
            </div>
            <p className="text-slate-600">
              {state.superAdmin?.name} · {state.superAdmin?.email} ·{' '}
              <span className="font-mono">{state.superAdmin?.phone}</span>
            </p>
            <p className="text-slate-500">
              Create username & password logins for Admin, Purchase, and Accounts. Purchase logins
              also unlock the Purchase Mobile App.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPlatformView('purchase_mobile')}
          className="px-3.5 py-2 text-xs font-medium text-brand bg-brand-soft border border-brand-soft rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap self-start md:self-auto"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Test Purchase Login on Mobile App</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Create Department Credentials */}
        <form
          onSubmit={handleCreateUser}
          className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs self-start"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <UserPlus className="w-4 h-4 text-brand" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Create Department Login Credentials
              </h3>
              <p className="text-slate-500">
                Assign username, password & exact module access authority.
              </p>
            </div>
          </div>

          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium">
              {formError}
            </div>
          )}

          <div>
            <label className="block font-medium text-slate-700 mb-1.5">Department Role</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'admin', label: 'Admin Dept' },
                  { id: 'purchase', label: 'Purchase Dept' },
                  { id: 'accounts', label: 'Accounts Dept' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleChange(r.id)}
                  className={`py-2 px-2 rounded-lg font-semibold border transition-colors ${
                    role === r.id
                      ? 'bg-brand text-white border-brand'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-slate-600 mb-1">Staff Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Karthik Subramanian"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Email ID</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@kaverimep.in"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Phone Number</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98400XXXXX"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Login Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={`e.g. ${role}_user`}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Password</label>
              <input
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Assign password"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <span className="block font-semibold text-slate-900">
              Authorized Features ({allowedModules.length} selected)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-lg">
              {MODULE_OPTIONS.map((mod) => {
                const checked = allowedModules.includes(mod.id);
                return (
                  <label
                    key={mod.id}
                    className="flex items-center gap-2 p-1.5 rounded hover:bg-white cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFormModule(mod.id)}
                    />
                    <span className="text-[11px] text-slate-800">{mod.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-brand text-white rounded-lg font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create Department Account</span>
          </button>
        </form>

        {/* Right: Existing Department Users & Live Permission Matrix */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-brand" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Department Accounts & Authority Matrix ({state.webUsers.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Toggle modules on/off in real time to control what each department sees after
                    signing in.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {state.webUsers.map((user) => {
                const showPass = !!revealedIds[user.id];
                const roleBadge =
                  user.role === 'admin'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : user.role === 'purchase'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                return (
                  <div
                    key={user.id}
                    className={`p-4 border rounded-xl space-y-3 text-xs ${
                      user.active
                        ? 'bg-white border-slate-200'
                        : 'bg-slate-50 border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-slate-900">{user.name}</span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-semibold uppercase border rounded-md ${roleBadge}`}
                          >
                            {user.role} Dept
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                              user.active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {user.active ? 'Active' : 'Suspended'}
                          </span>
                        </div>
                        <p className="text-slate-500 mt-0.5">
                          {user.email} · {user.phone}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            updateWebDepartmentUser(user.id, { active: !user.active })
                          }
                          className={`px-3 py-1.5 rounded-lg font-medium border ${
                            user.active
                              ? 'border-red-200 text-red-700 hover:bg-red-50'
                              : 'border-emerald-600 bg-emerald-700 text-white'
                          }`}
                        >
                          {user.active ? 'Suspend Access' : 'Restore Access'}
                        </button>
                      </div>
                    </div>

                    {/* Credentials Bar */}
                    <div className="flex flex-wrap items-center gap-4 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                        Username: <strong className="font-mono text-slate-900">{user.username}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                        Password:{' '}
                        <strong className="font-mono text-slate-900">
                          {showPass ? user.password : '••••••'}
                        </strong>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((prev) => ({ ...prev, [user.id]: !showPass }))
                          }
                          className="p-1 text-slate-500 hover:text-slate-800"
                          aria-label="Toggle password visibility"
                        >
                          {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </span>
                      {user.role === 'purchase' && (
                        <span className="text-[11px] font-medium text-brand ml-auto">
                          Works in Web + Purchase Mobile App
                        </span>
                      )}
                    </div>

                    {/* Granular Module Access Checkboxes */}
                    <div>
                      <p className="text-[11px] font-semibold text-slate-700 mb-1.5">
                        Granted Web Modules ({user.allowedModules.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {MODULE_OPTIONS.map((mod) => {
                          const enabled = user.allowedModules.includes(mod.id);
                          return (
                            <button
                              key={mod.id}
                              type="button"
                              onClick={() => toggleUserModule(user.id, user.allowedModules, mod.id)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border inline-flex items-center gap-1 transition-colors ${
                                enabled
                                  ? 'bg-brand-soft text-brand border-brand-soft'
                                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {enabled && <Check className="w-3 h-3" />}
                              <span>{mod.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
