import React from 'react';
import {
  ArrowUpRight,
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  IndianRupee,
  MapPin,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Users,
  Wrench,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { formatINR, StatusText } from '../shared/StatusText';
import { WebModuleId, WebRole } from '../../types/system';

interface DashboardOverviewProps {
  webRole: WebRole;
  allowedModules?: WebModuleId[];
  onNavigateTab: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  webRole,
  allowedModules,
  onNavigateTab,
}) => {
  const { state, setPlatformView } = useSystem();
  const canAccess = (mod: WebModuleId) =>
    webRole === 'super_admin' || !allowedModules || allowedModules.includes(mod);

  const totalRevenue = state.invoices.reduce((sum, i) => sum + i.totalAmount, 0);
  const totalCollected = state.invoices.reduce((sum, i) => sum + i.amountReceived, 0);
  const totalOutstanding = state.invoices.reduce((sum, i) => sum + i.balanceAmount, 0);
  const totalExpenses = state.transactions
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const pendingLocalBills = state.localPurchases.filter(
    (l) => l.status === 'Pending Accounts Review'
  ).length;
  const openComplaints = state.complaints.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Closed'
  ).length;
  const unassignedJobs = state.bookings.filter((b) => b.assignedEmployeeIds.length === 0).length;
  const pendingPRs = state.productRequests.filter(
    (p) => p.status !== 'Delivered' && p.status !== 'Rejected'
  ).length;
  const pendingAdminMaterialReqs = state.productRequests.filter(
    (p) => p.status === 'Pending Admin Review'
  ).length;
  const openSupplierPayables = state.supplierBills.filter((b) => b.status !== 'Paid').length;

  const kpis =
    webRole === 'purchase'
      ? [
          {
            label: 'Active Product Requests',
            value: String(pendingPRs),
            sub: 'From field sites & jobs',
            icon: ShoppingCart,
            actionTab: 'procurement_requests',
          },
          {
            label: 'Awaiting Price Comparison',
            value: String(
              state.productRequests.filter((p) => p.status === 'Price Comparison').length
            ),
            sub: '3-supplier quote matrix ready',
            icon: ClipboardCheck,
            actionTab: 'procurement_requests',
          },
          {
            label: 'Ordered / In Transit',
            value: String(state.productRequests.filter((p) => p.status === 'Ordered').length),
            sub: 'Pending site delivery',
            icon: Wrench,
            actionTab: 'procurement_pos',
          },
          {
            label: 'Verified Catalogue SKUs',
            value: String(state.products.length),
            sub: `${state.suppliers.filter((s) => s.approved).length} approved suppliers`,
            icon: Building2,
            actionTab: 'procurement_catalogue',
          },
        ]
      : webRole === 'accounts'
        ? [
            {
              label: 'Total Customer Collections',
              value: formatINR(totalCollected),
              sub: `Against ${formatINR(totalRevenue)} billed`,
              icon: IndianRupee,
              actionTab: 'accounts',
            },
            {
              label: 'Customer Outstanding',
              value: formatINR(totalOutstanding),
              sub: `${state.invoices.filter((i) => i.balanceAmount > 0).length} open GST invoices`,
              icon: FileSpreadsheet,
              actionTab: 'accounts',
            },
            {
              label: 'Local Shop Bills Pending',
              value: String(pendingLocalBills),
              sub: 'Uploaded from Field / Purchase App',
              icon: Receipt,
              actionTab: 'accounts',
            },
            {
              label: 'Recorded Expenses',
              value: formatINR(totalExpenses),
              sub: `${openSupplierPayables} PO bills · ${state.reimbursements.filter((r) => r.status !== 'Paid').length} staff claims`,
              icon: ClipboardCheck,
              actionTab: 'accounts',
            },
          ]
        : webRole === 'admin'
          ? [
              {
                label: 'Active Service Jobs',
                value: String(state.bookings.filter((b) => b.status !== 'Closed').length),
                sub: `${unassignedJobs} unassigned · ${state.employees.length} technicians`,
                icon: Wrench,
                actionTab: 'enquiries_bookings',
              },
              {
                label: 'Builders & Projects',
                value: `${state.projects.length} / ${state.projects.reduce((s, p) => s + p.sites.length, 0)} Sites`,
                sub: `${state.customers.length} total customer accounts`,
                icon: Building2,
                actionTab: 'customers_builders',
              },
              {
                label: 'Material Approvals',
                value: String(pendingAdminMaterialReqs),
                sub: 'Awaiting Admin gate review',
                icon: ShieldCheck,
                actionTab: 'admin_control',
              },
              {
                label: 'Open Complaints',
                value: String(openComplaints),
                sub: `${state.enquiries.length} active enquiries`,
                icon: ClipboardCheck,
                actionTab: 'admin_control',
              },
            ]
          : [
              {
                label: 'Active Service Jobs',
                value: String(
                  state.bookings.filter((b) => b.status !== 'Closed').length
                ),
                sub: `${unassignedJobs} unassigned · ${state.employees.length} technicians`,
                icon: Wrench,
                actionTab: 'enquiries_bookings',
              },
              {
                label: 'Builders & Projects',
                value: `${state.projects.length} / ${state.projects.reduce((s, p) => s + p.sites.length, 0)} Sites`,
                sub: `${state.customers.length} total customer accounts`,
                icon: Building2,
                actionTab: 'customers_builders',
              },
              {
                label: 'Collections & Receivables',
                value: formatINR(totalCollected),
                sub: `${formatINR(totalOutstanding)} pending balance`,
                icon: IndianRupee,
                actionTab: 'accounts',
              },
              {
                label: 'Procurement & Local Bills',
                value: `${pendingPRs} POs · ${pendingLocalBills} Local`,
                sub: `${openComplaints} open customer complaints`,
                icon: ShoppingCart,
                actionTab: pendingLocalBills > 0 ? 'accounts' : 'procurement_requests',
              },
            ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const iconColors = [
            'bg-blue-50 text-blue-700',
            'bg-emerald-50 text-emerald-700',
            'bg-amber-50 text-amber-700',
            'bg-indigo-50 text-indigo-700',
          ][idx % 4];
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigateTab(kpi.actionTab)}
              className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-brand transition-colors group"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">{kpi.label}</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconColors}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
                {kpi.value}
              </p>
              <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                <span>{kpi.sub}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Department Responsibility Quick Launch (Only Authorized Modules Shown) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {canAccess('admin_control') && (
          <button
            type="button"
            onClick={() => onNavigateTab('admin_control')}
            className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-brand transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brand" />
                Admin Department
              </span>
              <span className="font-mono font-semibold text-amber-700">
                {pendingAdminMaterialReqs} Req · {unassignedJobs} Jobs
              </span>
            </div>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Enquiries to bookings, technician logins, builder site progress, material approvals &
              division pricing.
            </p>
          </button>
        )}

        {canAccess('procurement_requests') && (
          <button
            type="button"
            onClick={() => onNavigateTab('procurement_requests')}
            className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-brand transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <ShoppingCart className="w-4 h-4 text-brand" />
                Purchase Department
              </span>
              <span className="font-mono font-semibold text-brand">
                {state.products.length} SKUs · {state.purchaseOrders.length} POs
              </span>
            </div>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Dispatch RFQs to approved suppliers, compare 3 vendor quotes, print POs & confirm GRN
              stock receipt.
            </p>
          </button>
        )}

        {canAccess('accounts') && (
          <button
            type="button"
            onClick={() => onNavigateTab('accounts')}
            className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-brand transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-brand" />
                Accounts Department
              </span>
              <span className="font-mono font-semibold text-emerald-700">
                {pendingLocalBills} Local · {openSupplierPayables} PO Bills
              </span>
            </div>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              GST invoices, PO vendor payables, local shop bill verification, staff reimbursements &
              GST filing ledger.
            </p>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Live Field Service Operations
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time job assignments, GPS check-ins & completion status
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('enquiries_bookings')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              Manage All Jobs
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Job ID</th>
                  <th className="py-2.5 px-4 font-medium">Customer / Site</th>
                  <th className="py-2.5 px-4 font-medium">Category</th>
                  <th className="py-2.5 px-4 font-medium">Technician</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.bookings.slice(0, 5).map((job) => {
                  const techs = state.employees
                    .filter((e) => job.assignedEmployeeIds.includes(e.id))
                    .map((e) => e.name)
                    .join(', ');
                  return (
                    <tr key={job.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {job.id}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{job.customerName}</p>
                        <p className="text-slate-500 truncate max-w-[220px]">
                          {job.siteName || job.city}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        {job.serviceCategory}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {techs || <span className="text-amber-700 font-medium">Unassigned</span>}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={job.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Cross-Platform Activity Feed
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                WhatsApp, SMS, Push FCM & Local Bill alerts
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPlatformView('employee_app')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              Open Mobile Apps
            </button>
          </div>
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-72">
            {state.notifications.slice(0, 6).map((ntf) => (
              <div key={ntf.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-blue-700">{ntf.channel}</span>
                  <span>{ntf.timestamp}</span>
                </div>
                <p className="text-xs font-semibold text-slate-900 mt-1">{ntf.title}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{ntf.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Tamil Nadu Multi-Branch Operations
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Centralized dispatch across Chennai, Coimbatore, Madurai & Trichy
              </p>
            </div>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.branches.map((branch) => (
              <div
                key={branch.id}
                className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    <span>{branch.name}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Manager: {branch.manager} · {branch.district}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                  {branch.activeTechnicians} Techs
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900">Service Categories & Standard Rates</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Configured Electrical, Lift, Inverter & Plumbing service lines
          </p>
          <div className="divide-y divide-slate-100">
            {state.serviceCategories.map((cat) => {
              const dotColor =
                cat.name === 'Electrical'
                  ? 'bg-amber-500'
                  : cat.name === 'Lift'
                    ? 'bg-indigo-600'
                    : cat.name === 'Inverter'
                      ? 'bg-emerald-600'
                      : 'bg-cyan-600';
              return (
                <div key={cat.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{cat.name} Services</p>
                      <p className="text-slate-500 truncate max-w-[240px]">
                        {cat.subServices.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold tabular-nums text-slate-900">
                      {formatINR(cat.defaultCharge)}
                    </p>
                    <p className="text-slate-500">{cat.unit}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
