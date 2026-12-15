import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MapPin,
  PackagePlus,
  Receipt,
  RotateCcw,
  Shield,
  Upload,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { APP_LOGO_URL, DEMO_IMAGES } from '../../data/seedData';
import { ServiceBooking } from '../../types/system';
import { AndroidPhoneFrame } from '../shared/DeviceFrames';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { formatINR, StatusText } from '../shared/StatusText';

type EmpTab = 'jobs' | 'local_bill' | 'materials' | 'profile';

export const FieldEmployeeApp: React.FC = () => {
  const {
    state,
    loggedInEmployeeId,
    loginEmployee,
    logoutEmployee,
    setPlatformView,
    setWebRole,
    performGpsCheckIn,
    updateJobStatus,
    uploadWorkPhoto,
    submitCompletionReport,
    submitProductRequest,
    uploadLocalPurchaseBill,
    demoResetCount,
    resetDemoData,
  } = useSystem();

  // Admin-Issued Employee Login State (No Self-Registration!)
  const [username, setUsername] = useState('aravind');
  const [password, setPassword] = useState('emp@101');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<EmpTab>('jobs');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    url: string;
    caption: string;
    meta: string;
  } | null>(null);
  const [completionRemarks, setCompletionRemarks] = useState('');
  const [materialItem, setMaterialItem] = useState('');
  const [materialQty, setMaterialQty] = useState(1);

  useEffect(() => {
    if (demoResetCount > 0) {
      setSelectedJobId(null);
      setCompletionRemarks('');
      setMaterialItem('');
      setTab('jobs');
    }
  }, [demoResetCount]);

  // Local Shop Purchase State
  const [billPhotoPreview, setBillPhotoPreview] = useState<string>(DEMO_IMAGES.localBill);
  const [billShopName, setBillShopName] = useState('');
  const [billNumber, setBillNumber] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billJobId, setBillJobId] = useState('');
  const [billRemarks, setBillRemarks] = useState('');
  const [paidPersonally, setPaidPersonally] = useState(true);

  // Formal Product Request State (linked to Product Catalogue)
  const [prProductId, setPrProductId] = useState<string>(state.products[0]?.id || '');
  const [prName, setPrName] = useState(state.products[0]?.name || 'Finolex FR-LSH 2.5 sqmm Copper Cable (90m)');
  const [prCategory, setPrCategory] = useState<string>(
    state.products[0]?.category || 'Wires and Cables'
  );
  const [prQty, setPrQty] = useState(4);
  const [prJobId, setPrJobId] = useState(state.bookings[0]?.id || 'JOB-2026-108');
  const [prUrgency, setPrUrgency] = useState<'Normal' | 'Urgent' | 'Critical'>('Urgent');
  const [prReason, setPrReason] = useState('Required for site sub-main wiring extension');

  const employee = state.employees.find((e) => e.id === loggedInEmployeeId) || null;

  const myJobs = employee
    ? state.bookings.filter((b) => b.assignedEmployeeIds.includes(employee.id))
    : [];
  const activeJobs = myJobs.filter(
    (b) => b.status !== 'Work Completed' && b.status !== 'Closed'
  );
  const completedJobs = myJobs.filter(
    (b) => b.status === 'Work Completed' || b.status === 'Closed'
  );
  const selectedJob: ServiceBooking | undefined = myJobs.find(
    (j) => j.id === selectedJobId
  );

  const myRequests = employee
    ? state.productRequests.filter((r) => r.employeeId === employee.id)
    : [];
  const myLocalBills = employee
    ? state.localPurchases.filter((l) => l.employeeId === employee.id)
    : [];
  const myReimbursements = employee
    ? state.reimbursements.filter((r) => r.employeeId === employee.id)
    : [];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = loginEmployee(username, password);
    if (!res.ok) setLoginError(res.error || 'Invalid credentials');
  };

  const handleBillFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBillPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadLocalBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee) return;
    uploadLocalPurchaseBill({
      employeeId: employee.id,
      billPhotoUrl: billPhotoPreview,
      shopName: billShopName || undefined,
      billNumber: billNumber || undefined,
      amount: billAmount ? Number(billAmount) : undefined,
      serviceJobId: billJobId || undefined,
      remarks: billRemarks || undefined,
      paidPersonally,
    });
    setBillShopName('');
    setBillNumber('');
    setBillAmount('');
    setBillRemarks('');
    setTab('profile');
  };

  const selectedCatalogProduct = state.products.find((p) => p.id === prProductId);

  const handleSelectCatalogProduct = (productId: string) => {
    setPrProductId(productId);
    const prod = state.products.find((p) => p.id === productId);
    if (prod) {
      setPrName(prod.name);
      setPrCategory(prod.category);
    }
  };

  const handleMaterialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee) return;
    const prod = state.products.find((p) => p.id === prProductId);
    submitProductRequest({
      productId: prod?.id,
      employeeId: employee.id,
      serviceJobId: prJobId || undefined,
      productName: prod ? prod.name : prName,
      category: prod ? prod.category : prCategory,
      brandModel: prod ? `${prod.brand} ${prod.modelNumber}` : 'Standard Approved Make',
      quantity: prQty,
      unit: prod?.unit || 'Nos',
      urgency: prUrgency,
      requiredDate: '2026-12-16',
      reason: prReason,
    });
  };

  return (
    <div className="min-h-screen bg-slate-200/60 lg:p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Android Mobile Device Frame */}
        <div className="lg:col-span-5 flex justify-center">
          <AndroidPhoneFrame deviceLabel="Field Employee Android App">
            {!employee ? (
              /* ADMIN-ISSUED LOGIN ONLY (NO SELF-REGISTRATION) */
              <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
                <div className="bg-brand-gradient text-white px-5 pt-7 pb-8 rounded-b-[28px] shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-white/85 truncate">
                      SERVICE MANAGEMENT SYSTEM
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={resetDemoData}
                        className="text-[11px] font-semibold text-amber-200 hover:text-white inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlatformView('web_admin')}
                        className="text-[11px] font-medium text-white/80 hover:text-white"
                      >
                        Office Panel
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 rounded-2xl bg-slate-950 border border-amber-400/50 p-1.5 shadow-md">
                    <ImageWithFallback
                      src={APP_LOGO_URL}
                      alt="SERVICE MANAGEMENT SYSTEM"
                      className="w-full h-28 object-contain"
                    />
                  </div>
                  <div className="mt-3">
                    <p className="text-[11px] font-medium text-amber-200">Field Technician App</p>
                    <h1 className="text-xl font-bold tracking-tight">Technician Sign In</h1>
                  </div>
                  <p className="text-xs text-white/80 mt-2 leading-relaxed">
                    Use the username & password assigned by your Office Admin to view jobs and
                    upload site bills.
                  </p>
                </div>

                <div className="p-5 space-y-4 flex-1">
                  {loginError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                      {loginError}
                    </div>
                  )}

                  <form onSubmit={handleLoginSubmit} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Employee Username
                      </label>
                      <input
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. aravind"
                        className="w-full min-h-[46px] px-3.5 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Password</label>
                      <div className="relative">
                        <input
                          required
                          type={showPass ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter Admin-issued password"
                          className="w-full min-h-[46px] pl-3.5 pr-11 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((v) => !v)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500"
                          aria-label="Toggle password visibility"
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full min-h-[48px] bg-brand text-white rounded-xl text-sm font-semibold shadow-sm"
                    >
                      Sign In
                    </button>
                  </form>

                  <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <span>
                      Employee self-registration is disabled. New technicians must be added by
                      Admin in the Office Web Panel.
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-medium text-slate-500">
                      Available Admin-Issued Logins (Tap to Sign In)
                    </p>
                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {state.employees.map((emp) => (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => loginEmployee(emp.username, emp.password)}
                          className="w-full min-h-[46px] px-3 py-2 bg-white border border-slate-200 hover:border-blue-400 rounded-xl text-left flex items-center justify-between"
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              {emp.name} · {emp.specialty}
                            </p>
                            <p className="text-[11px] font-mono text-slate-500">
                              user: {emp.username} · pass: {emp.password}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* LOGGED-IN FIELD TECHNICIAN MOBILE EXPERIENCE */
              <>
                <div className="flex-1 overflow-y-auto bg-slate-50 pb-20">
                  {tab === 'jobs' && !selectedJob && (
                    <div className="space-y-5">
                      {/* Rich Dark Field Header */}
                      <div className="bg-brand-gradient text-white px-5 pt-4 pb-6 rounded-b-[28px] space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] text-amber-200 font-medium truncate">
                              {employee.specialty} Division · {employee.branchCity}
                            </p>
                            <h2 className="text-lg font-bold tracking-tight mt-0.5 truncate">
                              {employee.name}
                            </h2>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={resetDemoData}
                              title="Reset Demo Data"
                              className="px-2.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-amber-200 hover:text-white text-[11px] font-semibold inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Reset</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setTab('profile')}
                              className="w-9 h-9 rounded-full bg-white/20 border border-white/25 text-white text-xs font-bold flex items-center justify-center shrink-0"
                              aria-label="Open technician profile"
                            >
                              {employee.name.slice(0, 2).toUpperCase()}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-black/20 border border-white/10 rounded-2xl p-2.5">
                            <span className="text-[10px] text-white/75">Active Jobs</span>
                            <p className="text-lg font-mono font-bold tabular-nums">
                              {activeJobs.length}
                            </p>
                          </div>
                          <div className="bg-black/20 border border-white/10 rounded-2xl p-2.5">
                            <span className="text-[10px] text-white/75">Completed</span>
                            <p className="text-lg font-mono font-bold tabular-nums text-emerald-300">
                              {completedJobs.length}
                            </p>
                          </div>
                          <div className="bg-black/20 border border-white/10 rounded-2xl p-2.5">
                            <span className="text-[10px] text-white/75">Local Bills</span>
                            <p className="text-lg font-mono font-bold tabular-nums text-amber-300">
                              {myLocalBills.length}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 space-y-4">
                        {/* Quick Action Buttons */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setTab('local_bill')}
                            className="min-h-[54px] p-3 bg-brand text-white rounded-2xl text-left flex items-center gap-2.5"
                          >
                            <Receipt className="w-5 h-5 shrink-0" />
                            <div>
                              <p className="text-xs font-bold">Local Shop Bill</p>
                              <p className="text-[10px] text-white/80">Upload photo</p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab('materials')}
                            className="min-h-[54px] p-3 bg-emerald-50 border border-emerald-200 hover:border-emerald-400 text-emerald-950 rounded-2xl text-left flex items-center gap-2.5"
                          >
                            <PackagePlus className="w-5 h-5 text-emerald-700 shrink-0" />
                            <div>
                              <p className="text-xs font-bold">Material Request</p>
                              <p className="text-[10px] text-emerald-700">Central Purchase</p>
                            </div>
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          <h3 className="text-xs font-bold text-slate-900">
                            Assigned Service Jobs ({myJobs.length})
                          </h3>
                          {myJobs.length === 0 ? (
                            <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                              No service jobs assigned yet. Admin can assign jobs to {employee.name}
                              .
                            </div>
                          ) : (
                            myJobs.map((job) => (
                              <button
                                key={job.id}
                                type="button"
                                onClick={() => setSelectedJobId(job.id)}
                                className="w-full text-left p-4 bg-white border border-slate-200 rounded-2xl hover:border-blue-400 active:scale-[0.99] transition-all space-y-2"
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-mono font-bold text-slate-900">
                                    {job.id} · {job.serviceCategory}
                                  </span>
                                  <StatusText status={job.status} />
                                </div>
                                <p className="text-sm font-bold text-slate-900">
                                  {job.customerName}
                                </p>
                                <p className="text-xs text-slate-600 line-clamp-2">
                                  {job.workDescription}
                                </p>
                                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                                  <span className="inline-flex items-center gap-1 truncate max-w-[200px]">
                                    <MapPin className="w-3 h-3 text-brand shrink-0" />
                                    {job.serviceAddress}
                                  </span>
                                  <span className="font-semibold text-brand inline-flex items-center">
                                    Open <ChevronRight className="w-3.5 h-3.5" />
                                  </span>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === 'jobs' && selectedJob && (
                    <div className="space-y-4">
                      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-3 h-13 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setSelectedJobId(null)}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-700"
                        >
                          <ArrowLeft className="w-5 h-5" />
                        </button>
                        <span className="text-sm font-bold font-mono text-slate-900">
                          {selectedJob.id}
                        </span>
                        <StatusText status={selectedJob.status} />
                      </div>

                      <div className="px-4 space-y-4 pb-6">
                        <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-1.5">
                          <p className="text-xs font-semibold text-brand">
                            {selectedJob.serviceCategory} · {selectedJob.priority} Priority
                          </p>
                          <h2 className="text-base font-bold text-slate-900">
                            {selectedJob.customerName}
                          </h2>
                          {selectedJob.siteName && (
                            <p className="text-xs font-medium text-slate-700">
                              {selectedJob.siteName}
                            </p>
                          )}
                          <p className="text-xs text-slate-600">{selectedJob.serviceAddress}</p>
                          <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-700 mt-1.5">
                            <span className="font-semibold text-slate-900 block mb-0.5">
                              Reported Work / Issue:
                            </span>
                            {selectedJob.workDescription}
                          </div>
                          <p className="text-xs font-mono text-slate-800 pt-1">
                            Contact: {selectedJob.contactNumber}
                          </p>
                        </div>

                        {/* Step 1: GPS Check-In */}
                        <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900">
                              1. GPS Site Check-In
                            </span>
                            {selectedJob.checkIn && (
                              <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                                {selectedJob.checkIn.time}
                              </span>
                            )}
                          </div>
                          {selectedJob.checkIn ? (
                            <p className="text-xs font-mono text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                              GPS Verified: {selectedJob.checkIn.coordinates}
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={() => performGpsCheckIn(selectedJob.id, employee.id)}
                              className="w-full min-h-[46px] bg-brand text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
                            >
                              <MapPin className="w-4 h-4" />
                              <span>Check In at Customer Site</span>
                            </button>
                          )}
                          {selectedJob.status === 'Checked In' && (
                            <button
                              type="button"
                              onClick={() => updateJobStatus(selectedJob.id, 'Work Started')}
                              className="w-full min-h-[46px] bg-slate-900 text-white rounded-xl text-xs font-semibold"
                            >
                              Start Service Work
                            </button>
                          )}
                        </div>

                        {/* Step 2: Customer Issue & Work Photos */}
                        <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900">
                              2. Issue & Work Photos ({selectedJob.workPhotos.length})
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                uploadWorkPhoto(
                                  selectedJob.id,
                                  selectedJob.workPhotos.length === 0 ? 'Before' : 'After',
                                  'Field technician verification photo',
                                  employee.name
                                )
                              }
                              className="px-3 py-2 text-xs font-semibold text-brand bg-brand-soft rounded-xl inline-flex items-center gap-1.5 min-h-[40px]"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Add Photo</span>
                            </button>
                          </div>
                          {selectedJob.workPhotos.length > 0 && (
                            <div className="grid grid-cols-2 gap-2">
                              {selectedJob.workPhotos.map((p) => {
                                const isCustomerUpload =
                                  p.uploadedBy.includes('Individual') ||
                                  p.uploadedBy.includes('Builder');
                                return (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() =>
                                      setLightboxPhoto({
                                        url: p.url,
                                        caption: p.caption,
                                        meta: `${p.stage} · ${p.uploadedBy} (${p.uploadedAt})`,
                                      })
                                    }
                                    className="text-left border border-slate-200 hover:border-blue-400 rounded-xl overflow-hidden"
                                  >
                                    <ImageWithFallback
                                      src={p.url}
                                      alt={p.caption}
                                      className="w-full h-24 object-cover"
                                    />
                                    <div className="p-1.5 space-y-0.5">
                                      <p
                                        className={`text-[10px] font-semibold truncate ${
                                          isCustomerUpload ? 'text-amber-700' : 'text-blue-700'
                                        }`}
                                      >
                                        {isCustomerUpload ? 'Customer Photo' : `${p.stage} Photo`} ·{' '}
                                        {p.uploadedAt}
                                      </p>
                                      <p className="text-[11px] font-medium text-slate-800 truncate">
                                        {p.caption}
                                      </p>
                                      <p className="text-[10px] text-slate-500 truncate">
                                        {p.uploadedBy}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Step 3: Completion Report */}
                        {selectedJob.status !== 'Work Completed' ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              submitCompletionReport(
                                selectedJob.id,
                                completionRemarks || 'Work tested and completed.',
                                materialItem
                                  ? { name: materialItem, quantity: materialQty, unit: 'Nos' }
                                  : null
                              );
                            }}
                            className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 text-xs"
                          >
                            <span className="block font-bold text-slate-900">
                              3. Submit Work Completion Report
                            </span>
                            <input
                              value={materialItem}
                              onChange={(e) => setMaterialItem(e.target.value)}
                              placeholder="Material used (e.g. 32A MCB)"
                              className="w-full min-h-[42px] px-3 border border-slate-200 rounded-xl"
                            />
                            <div className="grid grid-cols-3 gap-2">
                              <input
                                type="number"
                                min={1}
                                value={materialQty}
                                onChange={(e) => setMaterialQty(Number(e.target.value))}
                                className="min-h-[42px] px-3 border border-slate-200 rounded-xl font-mono"
                              />
                              <input
                                value={completionRemarks}
                                onChange={(e) => setCompletionRemarks(e.target.value)}
                                placeholder="Technician remarks..."
                                className="col-span-2 min-h-[42px] px-3 border border-slate-200 rounded-xl"
                              />
                            </div>
                            <button
                              type="submit"
                              className="w-full min-h-[46px] bg-emerald-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Mark Completed</span>
                            </button>
                          </form>
                        ) : (
                          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 font-medium">
                            Job completed at {selectedJob.completedAt} and synced to Office.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {tab === 'local_bill' && (
                    <form onSubmit={handleUploadLocalBill} className="p-4 space-y-4 text-xs">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">
                          Local Purchase — Upload Bill
                        </h2>
                        <p className="text-slate-500 mt-0.5">
                          Snap a photo of urgent local shop bills. Sent directly to Accounts
                          without formal PO delay.
                        </p>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                        <ImageWithFallback
                          src={billPhotoPreview}
                          alt="Local purchase bill preview"
                          className="w-full h-52 object-cover"
                        />
                        <div className="p-3 flex items-center justify-between gap-2 border-t border-slate-200">
                          <label className="min-h-[44px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Camera / Gallery</span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              onChange={handleBillFileChange}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setBillPhotoPreview(DEMO_IMAGES.localBill)}
                            className="min-h-[44px] px-3 text-blue-700 font-semibold"
                          >
                            Sample Bill
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <select
                          value={billJobId}
                          onChange={(e) => setBillJobId(e.target.value)}
                          className="w-full min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="">Link Service Job (Optional)</option>
                          {state.bookings.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.id} · {b.customerName}
                            </option>
                          ))}
                        </select>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            value={billShopName}
                            onChange={(e) => setBillShopName(e.target.value)}
                            placeholder="Shop Name (Optional)"
                            className="min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                          />
                          <input
                            type="number"
                            value={billAmount}
                            onChange={(e) => setBillAmount(e.target.value)}
                            placeholder="Amount ₹ (Optional)"
                            className="min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl font-mono"
                          />
                        </div>
                        <input
                          value={billNumber}
                          onChange={(e) => setBillNumber(e.target.value)}
                          placeholder="Bill No. (Optional)"
                          className="w-full min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl font-mono"
                        />
                        <input
                          value={billRemarks}
                          onChange={(e) => setBillRemarks(e.target.value)}
                          placeholder="Remarks (Optional)"
                          className="w-full min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                        />
                        <label className="flex items-center gap-2 min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl text-slate-700">
                          <input
                            type="checkbox"
                            checked={paidPersonally}
                            onChange={(e) => setPaidPersonally(e.target.checked)}
                            className="w-4 h-4"
                          />
                          <span>Paid personally (Request Reimbursement)</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full min-h-[48px] bg-brand text-white rounded-xl font-semibold text-sm"
                      >
                        Send Directly to Accounts
                      </button>
                    </form>
                  )}

                  {tab === 'materials' && (
                    <div className="p-4 space-y-4 text-xs">
                      <form
                        onSubmit={handleMaterialSubmit}
                        className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3"
                      >
                        <div>
                          <h2 className="text-sm font-bold text-slate-900">
                            Request Materials (Central Purchase)
                          </h2>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Pick from Catalogue → Admin approves → Purchase sends RFQ to Approved
                            Suppliers.
                          </p>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Select from Product Catalogue
                          </label>
                          <select
                            value={prProductId}
                            onChange={(e) => handleSelectCatalogProduct(e.target.value)}
                            className="w-full min-h-[44px] px-3 border border-slate-200 rounded-xl bg-white"
                          >
                            {state.products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} (Stock: {p.stockQty} {p.unit})
                              </option>
                            ))}
                            <option value="">Custom Item (Type manually)</option>
                          </select>
                        </div>

                        {selectedCatalogProduct ? (
                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                            {selectedCatalogProduct.imageUrl && (
                              <ImageWithFallback
                                src={selectedCatalogProduct.imageUrl}
                                alt={selectedCatalogProduct.name}
                                className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-slate-900 truncate">
                                {selectedCatalogProduct.brand} · {selectedCatalogProduct.modelNumber}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {selectedCatalogProduct.category} · Store Stock:{' '}
                                {selectedCatalogProduct.stockQty} {selectedCatalogProduct.unit}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <input
                              required
                              value={prName}
                              onChange={(e) => setPrName(e.target.value)}
                              placeholder="Custom Product Name"
                              className="w-full min-h-[44px] px-3 border border-slate-200 rounded-xl"
                            />
                            <select
                              value={prCategory}
                              onChange={(e) => setPrCategory(e.target.value)}
                              className="w-full min-h-[44px] px-3 border border-slate-200 rounded-xl bg-white"
                            >
                              <option>Wires and Cables</option>
                              <option>Electrical Materials</option>
                              <option>Lift Components</option>
                              <option>Inverter Equipment</option>
                              <option>Batteries</option>
                              <option>Plumbing Materials</option>
                            </select>
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Qty</label>
                            <input
                              type="number"
                              min={1}
                              value={prQty}
                              onChange={(e) => setPrQty(Number(e.target.value))}
                              className="w-full min-h-[42px] px-3 border border-slate-200 rounded-xl font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Job ID</label>
                            <select
                              value={prJobId}
                              onChange={(e) => setPrJobId(e.target.value)}
                              className="w-full min-h-[42px] px-2 border border-slate-200 rounded-xl bg-white"
                            >
                              {state.bookings.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.id}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Urgency</label>
                            <select
                              value={prUrgency}
                              onChange={(e) =>
                                setPrUrgency(e.target.value as 'Normal' | 'Urgent' | 'Critical')
                              }
                              className="w-full min-h-[42px] px-2 border border-slate-200 rounded-xl bg-white"
                            >
                              <option value="Normal">Normal</option>
                              <option value="Urgent">Urgent</option>
                              <option value="Critical">Critical</option>
                            </select>
                          </div>
                        </div>
                        <input
                          value={prReason}
                          onChange={(e) => setPrReason(e.target.value)}
                          placeholder="Reason / Site Note"
                          className="w-full min-h-[44px] px-3 border border-slate-200 rounded-xl"
                        />
                        <button
                          type="submit"
                          className="w-full min-h-[46px] bg-brand text-white rounded-xl font-semibold"
                        >
                          Submit Request to Admin & Purchase
                        </button>
                      </form>

                      <div className="space-y-2">
                        <h3 className="font-bold text-slate-700">
                          My Requests ({myRequests.length})
                        </h3>
                        {myRequests.map((req) => {
                          const thumb =
                            req.productImageUrl ||
                            state.products.find((p) => p.id === req.productId)?.imageUrl;
                          return (
                            <div
                              key={req.id}
                              className="p-3.5 bg-white border border-slate-200 rounded-2xl flex gap-3 items-start"
                            >
                              {thumb && (
                                <ImageWithFallback
                                  src={thumb}
                                  alt={req.productName}
                                  className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                                />
                              )}
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex justify-between gap-2">
                                  <span className="font-mono font-semibold text-slate-900">
                                    {req.id}
                                  </span>
                                  <StatusText status={req.status} />
                                </div>
                                <p className="font-medium text-slate-900">
                                  {req.productName} · {req.quantity} {req.unit}
                                </p>
                                {req.poNumber && (
                                  <p className="font-mono text-brand font-semibold">
                                    PO: {req.poNumber}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {tab === 'profile' && (
                    <div className="p-4 space-y-4 text-xs">
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3.5">
                        <div className="w-14 h-14 rounded-2xl bg-brand text-white font-bold text-lg flex items-center justify-center shrink-0">
                          {employee.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-slate-500">
                            {employee.id} · @{employee.username}
                          </p>
                          <h2 className="text-sm font-bold text-slate-900 truncate">
                            {employee.name}
                          </h2>
                          <p className="text-slate-600">{employee.role}</p>
                        </div>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                        <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Shield className="w-4 h-4 text-brand" />
                          <span>Technician Details (Admin Managed)</span>
                        </h3>
                        <div className="grid grid-cols-2 gap-y-2 pt-1">
                          <span className="text-slate-500">Division</span>
                          <span className="font-semibold text-slate-900 text-right">
                            {employee.specialty}
                          </span>
                          <span className="text-slate-500">Branch</span>
                          <span className="text-slate-900 text-right">{employee.branchCity}</span>
                          <span className="text-slate-500">Phone</span>
                          <span className="font-mono text-slate-900 text-right">
                            {employee.phone}
                          </span>
                        </div>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                        <h3 className="font-bold text-slate-900">
                          My Local Bills & Reimbursements ({myLocalBills.length})
                        </h3>
                        {myLocalBills.map((bill) => {
                          const rmb = myReimbursements.find((r) => r.localPurchaseId === bill.id);
                          return (
                            <div
                              key={bill.id}
                              className="pt-2 border-t border-slate-100 flex items-center justify-between"
                            >
                              <div>
                                <p className="font-mono font-semibold text-slate-900">{bill.id}</p>
                                <p className="text-slate-500">
                                  {bill.shopName || 'Pending Accounts Review'}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-mono font-semibold">
                                  {bill.amount ? formatINR(bill.amount) : 'TBD'}
                                </p>
                                <StatusText status={rmb ? `Reimb: ${rmb.status}` : bill.status} />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={resetDemoData}
                        className="w-full min-h-[44px] bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl font-semibold flex items-center justify-center gap-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Reset Demo Data (Restore Jobs)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedJobId(null);
                          logoutEmployee();
                        }}
                        className="w-full min-h-[46px] bg-white border border-red-200 text-red-700 rounded-2xl font-semibold flex items-center justify-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Native Bottom Tab Bar */}
                <nav className="absolute bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center">
                  {[
                    { id: 'jobs' as EmpTab, label: 'Jobs', icon: ClipboardList },
                    { id: 'local_bill' as EmpTab, label: 'Local Bill', icon: Receipt },
                    { id: 'materials' as EmpTab, label: 'Materials', icon: PackagePlus },
                    { id: 'profile' as EmpTab, label: 'Profile', icon: User },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setTab(item.id);
                          setSelectedJobId(null);
                        }}
                        className={`min-h-[48px] flex flex-col items-center justify-center ${
                          active ? 'text-brand' : 'text-slate-500'
                        }`}
                      >
                        <Icon className="w-[21px] h-[21px]" />
                        <span className="text-[11px] font-medium tracking-tight mt-1">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </>
            )}
          </AndroidPhoneFrame>
        </div>

        {/* Right: Desktop Live Connected Office Sync Inspector */}
        <div className="hidden lg:block lg:col-span-7 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Live Mobile-to-Office Synchronization
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Employees sign in with Admin-issued credentials. Add new employees in Office
                  Admin → Employees & Logins and test signing in right here.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="px-3 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWebRole('accounts');
                    setPlatformView('web_admin');
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
                >
                  Inspect in Accounts Panel
                </button>
                <button
                  type="button"
                  onClick={() => setPlatformView('customer_app')}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                >
                  Switch to Customer App
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
                <span className="text-slate-500">Technician Session</span>
                <p className="font-semibold text-slate-900 mt-1">
                  {employee ? employee.name : 'Signed Out (Login Screen)'}
                </p>
                <p className="text-slate-500 mt-0.5">
                  {employee ? `@${employee.username} · ${employee.branchCity}` : 'Admin Credentials'}
                </p>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
                <span className="text-slate-500">Pending Accounts Bills</span>
                <p className="text-lg font-mono font-bold text-amber-700 mt-1 tabular-nums">
                  {
                    state.localPurchases.filter((l) => l.status === 'Pending Accounts Review')
                      .length
                  }
                </p>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
                <span className="text-slate-500">Material Requests Open</span>
                <p className="text-lg font-mono font-bold text-blue-700 mt-1 tabular-nums">
                  {state.productRequests.filter((r) => r.status !== 'Delivered').length}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-900">
                Real-Time System Events & Department Alerts
              </h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-[420px] overflow-y-auto">
                {state.notifications.slice(0, 8).map((n) => (
                  <div key={n.id} className="p-3.5 text-xs">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="font-medium text-blue-700">
                        {n.channel} → {n.recipient}
                      </span>
                      <span>{n.timestamp}</span>
                    </div>
                    <p className="font-semibold text-slate-900 mt-1">{n.title}</p>
                    <p className="text-slate-600 mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-white rounded-xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {lightboxPhoto.caption}
                </p>
                <p className="text-xs text-slate-500 truncate">{lightboxPhoto.meta}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close photo preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-900 flex items-center justify-center max-h-[70vh] overflow-hidden">
              <ImageWithFallback
                src={lightboxPhoto.url}
                alt={lightboxPhoto.caption}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
