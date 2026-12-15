import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Eye,
  EyeOff,
  FileSpreadsheet,
  IndianRupee,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Receipt,
  RotateCcw,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Truck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { APP_LOGO_URL } from '../../data/seedData';
import { WebModuleId, WebRole } from '../../types/system';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { AccountsBillingView } from './AccountsBillingView';
import { AdminControlView } from './AdminControlView';
import { CustomersBuildersView } from './CustomersBuildersView';
import { DashboardOverview } from './DashboardOverview';
import { EmployeesCredentialsView } from './EmployeesCredentialsView';
import { EnquiriesBookingsView } from './EnquiriesBookingsView';
import { ProcurementView } from './ProcurementView';
import {
  PurchaseDashboardSection,
  PurchaseLocalBillsSection,
} from './PurchaseDashboardSection';
import { SuperAdminAccessView } from './SuperAdminAccessView';

const ALL_MODULES: WebModuleId[] = [
  'overview',
  'access_control',
  'admin_control',
  'enquiries_bookings',
  'customers_builders',
  'employees',
  'procurement_overview',
  'procurement_requests',
  'procurement_pos',
  'procurement_catalogue',
  'procurement_suppliers',
  'procurement_local_bills',
  'accounts',
];

const ROLE_LABELS: Record<WebRole, string> = {
  super_admin: 'Super Admin / Owner',
  admin: 'Admin Department',
  purchase: 'Purchase Department',
  accounts: 'Accounts Department',
};

export const WebAdminShell: React.FC<{ embeddedInMonitor?: boolean }> = ({
  embeddedInMonitor = false,
}) => {
  const {
    state,
    webRole,
    webSession,
    registerSuperAdmin,
    loginWebUser,
    logoutWebUser,
    setPlatformView,
    resetDemoData,
  } = useSystem();

  // Login / Super Admin Registration state
  const [authTab, setAuthTab] = useState<'login' | 'register_super'>('login');
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [saName, setSaName] = useState('');
  const [saEmail, setSaEmail] = useState('');
  const [saPhone, setSaPhone] = useState('');
  const [saPassword, setSaPassword] = useState('');
  const [saCompany, setSaCompany] = useState('SERVICE MANAGEMENT SYSTEM');

  const currentStaff = useMemo(() => {
    if (!webSession || webSession.type !== 'staff') return null;
    return state.webUsers.find((u) => u.id === webSession.userId) || null;
  }, [webSession, state.webUsers]);

  const allowedModules: WebModuleId[] = useMemo(() => {
    if (!webSession) return [];
    if (webSession.type === 'super_admin') return ALL_MODULES;
    return currentStaff?.allowedModules || [];
  }, [webSession, currentStaff]);

  const [activeTab, setActiveTab] = useState<WebModuleId>('overview');

  useEffect(() => {
    if (!webSession) return;
    if (!allowedModules.includes(activeTab)) {
      setActiveTab(allowedModules[0] || 'overview');
    }
  }, [webSession, allowedModules, activeTab]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = loginWebUser(loginId, loginPass);
    if (!res.ok) setAuthError(res.error || 'Login failed');
  };

  const handleRegisterSuperAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = registerSuperAdmin({
      name: saName,
      email: saEmail,
      phone: saPhone,
      password: saPassword,
      companyName: saCompany,
    });
    if (!res.ok) setAuthError(res.error || 'Registration failed');
  };

  // UNAUTHENTICATED OFFICE WEB PORTAL GATE
  if (!webSession) {
    return (
      <div
        className={`${
          embeddedInMonitor ? 'min-h-full' : 'min-h-screen'
        } bg-slate-50 flex flex-col justify-center p-6 sm:p-10`}
      >
        <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Brand & Super Admin First-Time Flow Info */}
          <div className="lg:col-span-5 bg-brand-gradient text-white rounded-2xl p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden bg-slate-950 border border-amber-400/40 shadow-lg p-1.5">
                <ImageWithFallback
                  src={APP_LOGO_URL}
                  alt="SERVICE MANAGEMENT SYSTEM"
                  className="w-full h-36 sm:h-44 object-contain mx-auto"
                />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                  Since 2022 · Unified Web Portal
                </p>
                <h1 className="text-xl font-bold tracking-tight leading-snug mt-0.5">
                  SERVICE MANAGEMENT SYSTEM
                </h1>
              </div>
              <div>
                <p className="text-sm font-semibold text-white/95">
                  Role-Based Operations Portal
                </p>
                <p className="text-xs text-white/80 mt-2 leading-relaxed">
                  One unified web portal controlled by the Super Admin. Register as Super Admin to
                  issue username & password logins for Admin, Purchase, and Accounts departments.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-black/20 border border-white/10">
                  <p className="font-semibold text-white">1. Super Admin Setup</p>
                  <p className="text-white/75 mt-0.5">
                    Register with Name, Email ID, Phone & Password to unlock full system control.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-black/20 border border-white/10">
                  <p className="font-semibold text-white">2. Department Access Control</p>
                  <p className="text-white/75 mt-0.5">
                    Admin, Purchase, and Accounts sign in with Super Admin-created credentials and
                    see only their authorized dashboard & tools.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-black/20 border border-white/10">
                  <p className="font-semibold text-white">3. Purchase Web ↔ Mobile Sync</p>
                  <p className="text-white/75 mt-0.5">
                    Purchase credentials also work in the Purchase Mobile App for outside market
                    purchasing.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPlatformView('purchase_mobile')}
                className="text-amber-200 hover:text-white font-medium inline-flex items-center gap-1.5"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Purchase Mobile App</span>
              </button>
              <button
                type="button"
                onClick={() => setPlatformView('customer_app')}
                className="text-white/80 hover:text-white font-medium inline-flex items-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Customer Portal</span>
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="text-amber-200 hover:text-white font-semibold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>

          {/* Right: Sign In / Super Admin Registration Card */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError(null);
                }}
                className={`py-2.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  authTab === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Department / Super Admin Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register_super');
                  setAuthError(null);
                }}
                className={`py-2.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  authTab === 'register_super'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Register Super Admin</span>
              </button>
            </div>

            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                {authError}
              </div>
            )}

            {authTab === 'login' ? (
              <div className="space-y-5">
                <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Username, Email ID, or Phone Number
                    </label>
                    <input
                      required
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      placeholder="e.g. owner@kaverimep.in or admin_ops / purchase_mgr / accounts_mgr"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Password</label>
                    <div className="relative">
                      <input
                        required
                        type={showPass ? 'text' : 'password'}
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                        placeholder="Enter password"
                        className="w-full pl-3.5 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500"
                        aria-label="Toggle password"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-brand text-white rounded-xl text-xs font-semibold shadow-xs"
                  >
                    Sign In to Authorized Workspace
                  </button>
                </form>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    Admin, Purchase & Accounts staff cannot self-register. Super Admin creates
                    their username, password, and module permissions inside Access Control.
                  </span>
                </div>

                {/* Quick 1-Click Role Sign In for Testing */}
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Quick Sign-In (Click any role to open its exact authorized view)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {state.superAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          loginWebUser(state.superAdmin!.email, state.superAdmin!.password)
                        }
                        className="p-3 border border-blue-200 bg-blue-50/60 hover:border-blue-400 rounded-xl text-left flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            Super Admin · {state.superAdmin.name}
                          </p>
                          <p className="text-[11px] font-mono text-slate-600 truncate">
                            {state.superAdmin.email} · {state.superAdmin.password}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-brand shrink-0" />
                      </button>
                    )}

                    {state.webUsers
                      .filter((u) => u.active)
                      .map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => loginWebUser(u.username, u.password)}
                          className="p-3 border border-slate-200 bg-white hover:border-blue-400 rounded-xl text-left flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {u.role.toUpperCase()} · {u.name}
                            </p>
                            <p className="text-[11px] font-mono text-slate-500 truncate">
                              {u.username} · {u.password}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterSuperAdmin} className="space-y-3.5 text-xs">
                <p className="text-slate-600 leading-relaxed">
                  Register the primary <strong>Super Admin</strong> account with your Name, Email
                  ID, Phone Number, and Password. Once registered, you can create login credentials
                  for Admin, Purchase, and Accounts departments.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-slate-700 mb-1">
                      Super Admin Full Name
                    </label>
                    <input
                      required
                      value={saName}
                      onChange={(e) => setSaName(e.target.value)}
                      placeholder="e.g. Anand Rajendran"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Email ID</label>
                    <input
                      required
                      type="email"
                      value={saEmail}
                      onChange={(e) => setSaEmail(e.target.value)}
                      placeholder="founder@company.in"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
                    <input
                      required
                      type="tel"
                      value={saPhone}
                      onChange={(e) => setSaPhone(e.target.value)}
                      placeholder="98400XXXXX"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Company Name</label>
                    <input
                      value={saCompany}
                      onChange={(e) => setSaCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Password</label>
                    <input
                      required
                      type="password"
                      value={saPassword}
                      onChange={(e) => setSaPassword(e.target.value)}
                      placeholder="Create strong password"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-brand text-white rounded-xl font-semibold shadow-xs"
                >
                  Register Super Admin & Enter Portal
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const pendingLocalBills = state.localPurchases.filter(
    (l) => l.status === 'Pending Accounts Review'
  ).length;
  const pendingAdminMaterialReqs = state.productRequests.filter(
    (r) => r.status === 'Pending Admin Review'
  ).length;
  const activePurchaseReqs = state.productRequests.filter(
    (r) => r.status !== 'Delivered' && r.status !== 'Rejected' && r.status !== 'Pending Admin Review'
  ).length;
  const openPosCount = state.purchaseOrders.filter((po) => po.status !== 'Delivered').length;
  const lowStockCount = state.products.filter((p) => p.stockQty <= p.reorderLevel).length;

  const allNavItems: {
    id: WebModuleId;
    label: string;
    icon: React.ElementType;
    badge?: string;
  }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'access_control',
      label: 'Access Control & Logins',
      icon: Shield,
      badge: `${state.webUsers.length} Users`,
    },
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
      id: 'procurement_overview',
      label: 'Purchase Dashboard',
      icon: ShoppingCart,
    },
    {
      id: 'procurement_requests',
      label: 'Requests & RFQ Matrix',
      icon: ClipboardCheck,
      badge: activePurchaseReqs > 0 ? `${activePurchaseReqs} RFQ` : undefined,
    },
    {
      id: 'procurement_pos',
      label: 'Purchase Orders & GRN',
      icon: FileSpreadsheet,
      badge: openPosCount > 0 ? `${openPosCount} Open` : undefined,
    },
    {
      id: 'procurement_catalogue',
      label: 'Product Catalogue & Stock',
      icon: Package,
      badge: lowStockCount > 0 ? `${lowStockCount} Low` : undefined,
    },
    {
      id: 'procurement_suppliers',
      label: 'Approved Suppliers',
      icon: Truck,
      badge: `${state.suppliers.filter((s) => s.approved).length}`,
    },
    {
      id: 'procurement_local_bills',
      label: 'Outside Bills & Payables',
      icon: Receipt,
      badge: pendingLocalBills > 0 ? `${pendingLocalBills} Bill` : undefined,
    },
    {
      id: 'accounts',
      label: 'Accounts & GST',
      icon: IndianRupee,
      badge: pendingLocalBills > 0 ? `${pendingLocalBills} Bill` : undefined,
    },
  ];

  const visibleNavItems = allNavItems.filter((item) => allowedModules.includes(item.id));
  const activeTitle =
    visibleNavItems.find((n) => n.id === activeTab)?.label ||
    visibleNavItems[0]?.label ||
    'Dashboard';

  return (
    <div
      className={`${
        embeddedInMonitor ? 'min-h-full' : 'min-h-screen'
      } flex flex-col lg:flex-row bg-slate-50`}
    >
      {/* 260px Role-Filtered Sidebar Navigation */}
      <aside className="lg:w-[260px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
        <div className="p-3.5 border-b border-slate-200 space-y-2.5">
          <div className="w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 p-1">
            <ImageWithFallback
              src={APP_LOGO_URL}
              alt="SERVICE MANAGEMENT SYSTEM"
              className="w-full h-24 object-contain"
            />
          </div>
          <div>
            <p className="text-xs font-bold tracking-tight text-slate-900 leading-tight">
              SERVICE MANAGEMENT SYSTEM
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">Unified Role-Based Web App</p>
          </div>
        </div>

        {/* Active Signed-In User Card */}
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="inline-block px-2 py-0.5 text-[10px] font-semibold uppercase bg-brand-soft text-brand rounded-md">
                {ROLE_LABELS[webRole]}
              </span>
              <p className="text-xs font-bold text-slate-900 truncate mt-1">
                {webSession.name}
              </p>
              <p className="text-[11px] font-mono text-slate-500 truncate">
                {webSession.type === 'super_admin'
                  ? webSession.email
                  : `@${webSession.username}`}
              </p>
            </div>
            <button
              type="button"
              onClick={logoutWebUser}
              title="Sign Out"
              className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg border border-slate-200 bg-white shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:flex-1">
          {visibleNavItems.map((item) => {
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
          <p className="text-[11px] font-medium text-slate-500">Mobile & Customer Apps</p>
          {(webRole === 'super_admin' || webRole === 'purchase') && (
            <button
              type="button"
              onClick={() => setPlatformView('purchase_mobile')}
              className="w-full px-3 py-2 text-xs font-semibold text-white bg-brand hover:opacity-95 rounded-lg flex items-center gap-2"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Purchase Mobile App</span>
            </button>
          )}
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
            <span>Customer Website & App</span>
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
              onClick={logoutWebUser}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch User</span>
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1400px] w-full mx-auto">
          {activeTab === 'overview' && allowedModules.includes('overview') && (
            <DashboardOverview
              webRole={webRole}
              allowedModules={allowedModules}
              onNavigateTab={(tab) => setActiveTab(tab as WebModuleId)}
            />
          )}
          {activeTab === 'access_control' && webSession.type === 'super_admin' && (
            <SuperAdminAccessView />
          )}
          {activeTab === 'admin_control' && allowedModules.includes('admin_control') && (
            <AdminControlView onNavigateTab={(tab) => setActiveTab(tab as WebModuleId)} />
          )}
          {activeTab === 'enquiries_bookings' &&
            allowedModules.includes('enquiries_bookings') && <EnquiriesBookingsView />}
          {activeTab === 'customers_builders' &&
            allowedModules.includes('customers_builders') && <CustomersBuildersView />}
          {activeTab === 'employees' && allowedModules.includes('employees') && (
            <EmployeesCredentialsView />
          )}
          {activeTab === 'procurement_overview' &&
            allowedModules.includes('procurement_overview') && (
              <PurchaseDashboardSection
                onNavigateModule={(tab) => setActiveTab(tab as WebModuleId)}
              />
            )}
          {activeTab === 'procurement_requests' &&
            allowedModules.includes('procurement_requests') && (
              <ProcurementView forcedSubTab="requests" hideSubTabs />
            )}
          {activeTab === 'procurement_pos' && allowedModules.includes('procurement_pos') && (
            <ProcurementView forcedSubTab="pos" hideSubTabs />
          )}
          {activeTab === 'procurement_catalogue' &&
            allowedModules.includes('procurement_catalogue') && (
              <ProcurementView forcedSubTab="catalogue" hideSubTabs />
            )}
          {activeTab === 'procurement_suppliers' &&
            allowedModules.includes('procurement_suppliers') && (
              <ProcurementView forcedSubTab="suppliers" hideSubTabs />
            )}
          {activeTab === 'procurement_local_bills' &&
            allowedModules.includes('procurement_local_bills') && <PurchaseLocalBillsSection />}
          {activeTab === 'accounts' && allowedModules.includes('accounts') && (
            <AccountsBillingView />
          )}
        </main>
      </div>
    </div>
  );
};
