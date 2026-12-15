import React, { useEffect, useState } from 'react';
import {
  Building2,
  ClipboardList,
  IndianRupee,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { WebRole } from '../../types/system';
import { AccountsBillingView } from './AccountsBillingView';
import { AdminControlView } from './AdminControlView';
import { CustomersBuildersView } from './CustomersBuildersView';
import { DashboardOverview } from './DashboardOverview';
import { EmployeesCredentialsView } from './EmployeesCredentialsView';
import { EnquiriesBookingsView } from './EnquiriesBookingsView';
import { ProcurementView } from './ProcurementView';

type AdminTab =
  | 'overview'
  | 'admin_control'
  | 'enquiries_bookings'
  | 'customers_builders'
  | 'employees'
  | 'procurement'
  | 'accounts';

const ROLE_LABELS: Record<WebRole, string> = {
  super_admin: 'Super Admin / Owner',
  admin: 'Admin Department',
  purchase: 'Purchase Department',
  accounts: 'Accounts Department',
};

export const WebAdminShell: React.FC<{ embeddedInMonitor?: boolean }> = ({
  embeddedInMonitor = false,
}) => {
  const { state, webRole, setWebRole, setPlatformView, resetDemoData } = useSystem();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  useEffect(() => {
    if (webRole === 'admin') setActiveTab('admin_control');
    else if (webRole === 'purchase') setActiveTab('procurement');
    else if (webRole === 'accounts') setActiveTab('accounts');
    else setActiveTab('overview');
  }, [webRole]);

  const pendingLocalBills = state.localPurchases.filter(
    (l) => l.status === 'Pending Accounts Review'
  ).length;
  const pendingAdminMaterialReqs = state.productRequests.filter(
    (r) => r.status === 'Pending Admin Review'
  ).length;
  const activePurchaseReqs = state.productRequests.filter(
    (r) => r.status !== 'Delivered' && r.status !== 'Rejected' && r.status !== 'Pending Admin Review'
  ).length;

  const navItems: { id: AdminTab; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'admin_control',
      label: 'Admin Control & Rates',
      icon: ShieldCheck,
      badge: pendingAdminMaterialReqs > 0 ? `${pendingAdminMaterialReqs} Req` : undefined,
    },
    { id: 'enquiries_bookings', label: 'Enquiries & Jobs', icon: ClipboardList },
    { id: 'customers_builders', label: 'Builders & Clients', icon: Building2 },
    { id: 'employees', label: 'Employees & Logins', icon: Users },
    {
      id: 'procurement',
      label: 'Procurement & POs',
      icon: ShoppingCart,
      badge: activePurchaseReqs > 0 ? `${activePurchaseReqs} PO` : undefined,
    },
    {
      id: 'accounts',
      label: 'Accounts & GST',
      icon: IndianRupee,
      badge: pendingLocalBills > 0 ? `${pendingLocalBills} Bill` : undefined,
    },
  ];

  const activeTitle = navItems.find((n) => n.id === activeTab)?.label || 'Dashboard';

  return (
    <div className={`${embeddedInMonitor ? 'min-h-full' : 'min-h-screen'} flex flex-col lg:flex-row bg-slate-50`}>
      {/* 260px Sidebar Navigation */}
      <aside className="lg:w-[260px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200">
          <p className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Kaveri MEP Suite
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Office Web Operations Panel</p>
        </div>

        <div className="px-4 py-3 border-b border-slate-200">
          <label className="block text-[11px] font-medium text-slate-500 mb-1.5">
            Active Office Department
          </label>
          <select
            value={webRole}
            onChange={(e) => setWebRole(e.target.value as WebRole)}
            className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
          >
            {(Object.keys(ROLE_LABELS) as WebRole[]).map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`text-[11px] font-mono ${
                      active ? 'text-blue-100' : 'text-amber-700 font-semibold'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-slate-200 space-y-2">
          <p className="text-[11px] font-medium text-slate-500">Switch to Mobile Apps</p>
          <button
            type="button"
            onClick={() => setPlatformView('employee_app')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg flex items-center gap-2"
          >
            <Smartphone className="w-3.5 h-3.5 text-brand" />
            <span>Field Employee App</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatformView('customer_app')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg flex items-center gap-2"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Customer & Builder App</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
            <span className="font-medium text-slate-700 truncate">{ROLE_LABELS[webRole]}</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-slate-900 truncate">{activeTitle}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPlatformView('employee_app')}
              className="lg:hidden px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg whitespace-nowrap"
            >
              Mobile Apps
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1400px] w-full mx-auto">
          {activeTab === 'overview' && (
            <DashboardOverview
              webRole={webRole}
              onNavigateTab={(tab) => setActiveTab(tab as AdminTab)}
            />
          )}
          {activeTab === 'admin_control' && (
            <AdminControlView onNavigateTab={(tab) => setActiveTab(tab as AdminTab)} />
          )}
          {activeTab === 'enquiries_bookings' && <EnquiriesBookingsView />}
          {activeTab === 'customers_builders' && <CustomersBuildersView />}
          {activeTab === 'employees' && <EmployeesCredentialsView />}
          {activeTab === 'procurement' && <ProcurementView />}
          {activeTab === 'accounts' && <AccountsBillingView />}
        </main>
      </div>
    </div>
  );
};
