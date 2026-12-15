import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Plus,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Users,
  XCircle,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { formatINR, StatusText } from '../shared/StatusText';

interface AdminControlViewProps {
  onNavigateTab: (tab: string) => void;
}

export const AdminControlView: React.FC<AdminControlViewProps> = ({ onNavigateTab }) => {
  const {
    state,
    approveProductRequestToPurchase,
    rejectProductRequest,
    updateServiceCategory,
    addBranch,
  } = useSystem();

  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCharge, setEditCharge] = useState<number>(0);
  const [editUnit, setEditUnit] = useState<string>('');

  const [showBranchModal, setShowBranchModal] = useState(false);
  const [branchForm, setBranchForm] = useState({
    name: '',
    city: '',
    district: '',
    manager: '',
    activeTechnicians: 4,
  });

  const pendingMaterialReqs = state.productRequests.filter(
    (r) => r.status === 'Pending Admin Review'
  );

  const openComplaintsCount = state.complaints.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Closed'
  ).length;

  const unassignedBookingsCount = state.bookings.filter(
    (b) => b.assignedEmployeeIds.length === 0
  ).length;

  const newEnquiriesCount = state.enquiries.filter(
    (e) => e.status !== 'Service Booking Created' && e.status !== 'Rejected'
  ).length;

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.name.trim() || !branchForm.city.trim()) return;
    addBranch({
      ...branchForm,
      district: branchForm.district.trim() || branchForm.city.trim(),
    });
    setShowBranchModal(false);
    setBranchForm({ name: '', city: '', district: '', manager: '', activeTechnicians: 4 });
  };

  return (
    <div className="space-y-6">
      {/* Admin Department Full Functional Scope */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand" />
              <span>Admin Department — Full Operational Responsibilities</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              End-to-end control over customer enquiries, technician dispatch, mobile credentials,
              builder sites, material approvals, and service pricing.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600 whitespace-nowrap">
            {state.branches.length} Branches · {state.employees.length} Staff
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
          <button
            type="button"
            onClick={() => onNavigateTab('enquiries_bookings')}
            className="text-left p-4 border border-slate-200 rounded-xl hover:border-brand transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5 text-brand" />
                1. Enquiries & Service Dispatch
              </span>
              <span className="font-mono font-semibold text-amber-700">
                {newEnquiriesCount} Open
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Log leads from Phone/WhatsApp/App, follow up, convert approved quotes into Jobs, and
              assign single or multiple field technicians.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('employees')}
            className="text-left p-4 border border-slate-200 rounded-xl hover:border-brand transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brand" />
                2. Employee Onboarding & Logins
              </span>
              <span className="font-mono font-semibold text-slate-700">
                {state.employees.length} Active
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Register technicians, assign division & branch, issue or reset Employee App
              usernames/passwords, and update duty status.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('customers_builders')}
            className="text-left p-4 border border-slate-200 rounded-xl hover:border-brand transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-brand" />
                3. Builders, Projects & Sites
              </span>
              <span className="font-mono font-semibold text-slate-700">
                {state.projects.length} Projects
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Register residential & builder accounts, create construction projects, add sites, and
              track site-wise progress percentages.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('enquiries_bookings')}
            className="text-left p-4 border border-slate-200 rounded-xl hover:border-brand transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Settings2 className="w-3.5 h-3.5 text-brand" />
                4. Unassigned Jobs & Complaints
              </span>
              <span className="font-mono font-semibold text-red-700">
                {unassignedBookingsCount} Unassigned · {openComplaintsCount} Escalations
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Assign technicians to new customer app bookings and monitor priority complaints until
              closure remarks are logged.
            </p>
          </button>

          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/70 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-brand" />
                5. Material Request Approval
              </span>
              <span className="font-mono font-semibold text-amber-700">
                {pendingMaterialReqs.length} Pending
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Verify technician material requests below before forwarding them to Purchase
              Department for 3-vendor RFQs and PO generation.
            </p>
          </div>

          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/70 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand" />
                6. Service Rates & Branch Zones
              </span>
              <span className="font-mono font-semibold text-slate-700">
                {state.serviceCategories.length} Divisions
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Configure standard visit charges for Electrical, Lift, Inverter & Plumbing lines and
              manage Tamil Nadu branch offices below.
            </p>
          </div>
        </div>
      </div>

      {/* Pending Material Request Approvals (Admin -> Purchase Gate) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Admin Approval Queue — Field Material Requests ({pendingMaterialReqs.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Approve valid site requirements to auto-dispatch RFQs to Approved Suppliers in
              Purchase Department.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('procurement_requests')}
            className="text-xs font-medium text-brand hover:underline whitespace-nowrap"
          >
            Open Purchase Department
          </button>
        </div>

        {pendingMaterialReqs.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            All technician material requests have been reviewed. New requests from the Employee App
            will appear here automatically.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingMaterialReqs.map((req) => (
              <div
                key={req.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{req.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-amber-700">{req.urgency}</span>
                    <span aria-hidden="true">·</span>
                    <StatusText status={req.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {req.productName} ({req.quantity} {req.unit})
                  </p>
                  <p className="text-slate-600">
                    Requested by <strong>{req.employeeName}</strong> for{' '}
                    {req.siteName || req.customerName} · Needed by{' '}
                    <span className="font-mono">{req.requiredDate}</span>
                  </p>
                  <p className="text-slate-500">Reason: {req.reason}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => approveProductRequestToPurchase(req.id)}
                    className="px-3.5 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve & Send RFQ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectProductRequest(req.id, 'Available in central store')}
                    className="px-3 py-2 text-xs font-medium text-red-700 border border-slate-200 hover:bg-red-50 rounded-lg inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Unassigned Service Jobs & Open Customer Complaints Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Unassigned Customer Bookings ({unassignedBookingsCount})
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('enquiries_bookings')}
              className="text-xs font-medium text-brand hover:underline"
            >
              Assign Technicians
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {state.bookings
              .filter((b) => b.assignedEmployeeIds.length === 0)
              .map((job) => (
                <div key={job.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-slate-900">
                      {job.id} · {job.serviceCategory}
                    </p>
                    <p className="font-medium text-slate-800 mt-0.5">{job.customerName}</p>
                    <p className="text-slate-500 truncate">{job.workDescription}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('enquiries_bookings')}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg whitespace-nowrap shrink-0"
                  >
                    Dispatch
                  </button>
                </div>
              ))}
            {unassignedBookingsCount === 0 && (
              <div className="p-5 text-center text-xs text-slate-500">
                All active service bookings have assigned field technicians.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Open Customer Complaints ({openComplaintsCount})
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('enquiries_bookings')}
              className="text-xs font-medium text-brand hover:underline"
            >
              Resolve Queue
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {state.complaints
              .filter((c) => c.status !== 'Resolved' && c.status !== 'Closed')
              .map((cmp) => {
                const photos =
                  cmp.photoUrls && cmp.photoUrls.length > 0
                    ? cmp.photoUrls
                    : cmp.photoUrl
                      ? [cmp.photoUrl]
                      : [];
                return (
                  <div key={cmp.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      {photos.length > 0 && (
                        <div className="relative shrink-0">
                          <ImageWithFallback
                            src={photos[0]}
                            alt={`${cmp.id} issue photo`}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200"
                          />
                          {photos.length > 1 && (
                            <span className="absolute -bottom-1 -right-1 px-1 py-0.5 rounded bg-slate-900 text-white text-[10px] font-mono">
                              +{photos.length - 1}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-900">{cmp.id}</span>
                          <span aria-hidden="true">·</span>
                          <StatusText status={cmp.status} />
                        </div>
                        <p className="font-medium text-slate-800 mt-0.5 truncate">
                          {cmp.customerName}
                          {cmp.projectOrSite ? ` · ${cmp.projectOrSite}` : ''}
                        </p>
                        <p className="text-slate-500 truncate">{cmp.description}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-red-700 shrink-0">{cmp.priority}</span>
                  </div>
                );
              })}
            {openComplaintsCount === 0 && (
              <div className="p-5 text-center text-xs text-slate-500">
                No open customer escalations.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Service Categories Pricing & Tamil Nadu Branches */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Service Divisions & Standard Visit Charges
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes reflect across customer booking estimates & service intake.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {state.serviceCategories.map((cat) => {
              const editing = editingCatId === cat.id;
              return (
                <div
                  key={cat.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900">{cat.name} Services</p>
                      <span aria-hidden="true">·</span>
                      <StatusText status={cat.enabled ? 'Active' : 'On Hold'} />
                    </div>
                    <p className="text-slate-500 mt-0.5">{cat.subServices.join(' · ')}</p>
                  </div>

                  {editing ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        value={editCharge}
                        onChange={(e) => setEditCharge(Number(e.target.value))}
                        className="w-24 px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                      />
                      <input
                        value={editUnit}
                        onChange={(e) => setEditUnit(e.target.value)}
                        className="w-28 px-2.5 py-1.5 border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateServiceCategory(cat.id, {
                            defaultCharge: editCharge,
                            unit: editUnit,
                          });
                          setEditingCatId(null);
                        }}
                        className="px-3 py-1.5 bg-brand text-white rounded-lg font-medium"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="font-mono font-bold text-slate-900 tabular-nums">
                          {formatINR(cat.defaultCharge)}
                        </p>
                        <p className="text-slate-500">{cat.unit}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setEditCharge(cat.defaultCharge);
                          setEditUnit(cat.unit);
                        }}
                        className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 font-medium"
                      >
                        Edit Rate
                      </button>
                      <button
                        type="button"
                        onClick={() => updateServiceCategory(cat.id, { enabled: !cat.enabled })}
                        className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 font-medium"
                      >
                        {cat.enabled ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Tamil Nadu Branches</h3>
              <p className="text-xs text-slate-500 mt-0.5">Regional operations hubs</p>
            </div>
            <button
              type="button"
              onClick={() => setShowBranchModal(true)}
              className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Branch</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {state.branches.map((br) => (
              <div key={br.id} className="p-4 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{br.name}</p>
                  <p className="text-slate-500 mt-0.5">
                    Manager: {br.manager} · {br.city}
                  </p>
                </div>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {br.activeTechnicians} Techs
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showBranchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddBranch}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">Add Regional Branch Hub</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Branch Name</label>
                <input
                  required
                  value={branchForm.name}
                  onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                  placeholder="e.g. Salem North Zone"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">City</label>
                  <input
                    required
                    value={branchForm.city}
                    onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                    placeholder="Salem"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Active Techs</label>
                  <input
                    type="number"
                    min={1}
                    value={branchForm.activeTechnicians}
                    onChange={(e) =>
                      setBranchForm({ ...branchForm, activeTechnicians: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Branch Manager</label>
                <input
                  required
                  value={branchForm.manager}
                  onChange={(e) => setBranchForm({ ...branchForm, manager: e.target.value })}
                  placeholder="Manager Full Name"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBranchModal(false)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg"
              >
                Save Branch
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
