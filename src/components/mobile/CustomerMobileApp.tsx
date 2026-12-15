import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Building2,
  CalendarPlus,
  Check,
  ChevronRight,
  CreditCard,
  FileText,
  Home,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  ShieldCheck,
  Sun,
  User,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { GstInvoice, QuotationEstimate, ServiceCategoryName } from '../../types/system';
import { AndroidPhoneFrame } from '../shared/DeviceFrames';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { InvoicePreviewModal } from '../shared/InvoicePreviewModal';
import { formatINR, StatusText } from '../shared/StatusText';

type CustTab = 'home' | 'activity' | 'billing' | 'profile';

const SERVICE_TILES: {
  name: ServiceCategoryName;
  subtitle: string;
  rate: string;
  icon: React.ElementType;
  accentBg: string;
  accentText: string;
}[] = [
  {
    name: 'Electrical',
    subtitle: 'Wiring, DB & Panels',
    rate: 'From ₹1,200',
    icon: Zap,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
  },
  {
    name: 'Lift',
    subtitle: 'Service & Rescue',
    rate: 'From ₹3,500',
    icon: ArrowUpDown,
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
  },
  {
    name: 'Inverter',
    subtitle: 'UPS & Battery Bank',
    rate: 'From ₹950',
    icon: Sun,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
  },
  {
    name: 'Plumbing',
    subtitle: 'Piping & Pumps',
    rate: 'From ₹850',
    icon: Wrench,
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-700',
  },
];

export const CustomerMobileApp: React.FC = () => {
  const {
    state,
    loggedInCustomerId,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    addCustomerAddress,
    setPlatformView,
    createBooking,
    recordCustomerPayment,
    submitComplaint,
  } = useSystem();

  // Auth Screens State
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginMobile, setLoginMobile] = useState('9841073291');
  const [loginPassword, setLoginPassword] = useState('1234');
  const [authError, setAuthError] = useState<string | null>(null);

  const [regType, setRegType] = useState<'Individual' | 'Builder' | 'Contractor'>('Individual');
  const [regName, setRegName] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regGstin, setRegGstin] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('Chennai');

  // App Tab & Sheet State
  const [tab, setTab] = useState<CustTab>('home');
  const [bookingSheetOpen, setBookingSheetOpen] = useState(false);
  const [bookCategory, setBookCategory] = useState<ServiceCategoryName>('Electrical');
  const [bookDate, setBookDate] = useState('2026-12-16');
  const [bookDesc, setBookDesc] = useState('');
  const [selectedAddress, setSelectedAddress] = useState('');

  const [complaintSheetOpen, setComplaintSheetOpen] = useState(false);
  const [compCategory, setCompCategory] = useState<ServiceCategoryName>('Electrical');
  const [compDesc, setCompDesc] = useState('');
  const [compPriority, setCompPriority] = useState<'Normal' | 'High' | 'Critical'>('High');

  const [newAddressText, setNewAddressText] = useState('');
  const [showAddAddress, setShowAddAddress] = useState(false);

  const [previewInvoice, setPreviewInvoice] = useState<GstInvoice | null>(null);
  const [previewEstimate, setPreviewEstimate] = useState<QuotationEstimate | null>(null);

  const customer = state.customers.find((c) => c.id === loggedInCustomerId) || null;
  const isBuilder =
    customer?.customerType === 'Builder' || customer?.customerType === 'Contractor';

  const myBookings = customer
    ? state.bookings.filter((b) => b.customerId === customer.id)
    : [];
  const myProjects = customer
    ? state.projects.filter((p) => p.builderCustomerId === customer.id)
    : [];
  const myInvoices = customer
    ? state.invoices.filter((i) => i.customerId === customer.id)
    : [];
  const myEstimates = customer
    ? state.estimates.filter((e) => e.customerId === customer.id)
    : [];
  const myComplaints = customer
    ? state.complaints.filter((c) => c.customerId === customer.id)
    : [];

  const totalPendingBalance = myInvoices.reduce((sum, i) => sum + i.balanceAmount, 0);
  const totalPaid = myInvoices.reduce((sum, i) => sum + i.amountReceived, 0);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = loginCustomer(loginMobile, loginPassword);
    if (!res.ok) setAuthError(res.error || 'Login failed');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!regName.trim() || !regMobile.trim() || !regPassword.trim()) {
      setAuthError('Please fill name, mobile number, and password.');
      return;
    }
    registerCustomer({
      name: regName.trim(),
      customerType: regType,
      companyName: regType !== 'Individual' ? regCompany.trim() || regName.trim() : undefined,
      gstin: regType !== 'Individual' ? regGstin.trim() : undefined,
      mobile: regMobile.trim(),
      email: regEmail.trim(),
      password: regPassword,
      address: regAddress.trim() || 'Anna Nagar',
      city: regCity,
    });
    setTab('home');
  };

  const openBookSheet = (category: ServiceCategoryName) => {
    setBookCategory(category);
    setSelectedAddress(
      customer?.savedAddresses?.[0] || `${customer?.doorStreet}, ${customer?.city}`
    );
    setBookingSheetOpen(true);
  };

  const handleBookService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !bookDesc.trim()) return;
    createBooking({
      customerId: customer.id,
      serviceCategory: bookCategory,
      workDescription: bookDesc,
      preferredDate: bookDate,
      estimatedAmount:
        bookCategory === 'Lift'
          ? 3500
          : bookCategory === 'Electrical'
            ? 1200
            : bookCategory === 'Inverter'
              ? 950
              : 850,
      priority: 'Standard',
      assignedEmployeeIds: [],
    });
    setBookDesc('');
    setBookingSheetOpen(false);
    setTab('activity');
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !compDesc.trim()) return;
    submitComplaint({
      customerId: customer.id,
      serviceCategory: compCategory,
      description: compDesc,
      priority: compPriority,
    });
    setCompDesc('');
    setComplaintSheetOpen(false);
  };

  const jobStageStep = (status: string): number => {
    if (status === 'New') return 1;
    if (status === 'Assigned' || status === 'Accepted' || status === 'On the Way') return 2;
    if (status === 'Checked In' || status === 'Work Started' || status === 'Work on Hold') return 3;
    return 4;
  };

  return (
    <div className="min-h-screen bg-slate-200/60 lg:p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex justify-center">
          <AndroidPhoneFrame deviceLabel="Customer & Builder Android App">
            {!customer ? (
              /* AUTHENTICATION SCREEN (Self-Registration + Login with Builder / Individual Selector) */
              <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
                <div className="bg-brand-gradient text-white px-5 pt-6 pb-7 rounded-b-[28px] shrink-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-white/80">Kaveri MEP Services</span>
                    <button
                      type="button"
                      onClick={() => setPlatformView('web_admin')}
                      className="text-[11px] font-medium text-white/80 hover:text-white"
                    >
                      Office Panel
                    </button>
                  </div>
                  <h1 className="text-xl font-bold tracking-tight mt-2">
                    {authMode === 'login' ? 'Welcome Back' : 'Create Customer Account'}
                  </h1>
                  <p className="text-xs text-white/80 mt-1">
                    {authMode === 'login'
                      ? 'Sign in to book technicians, track live jobs, and download GST invoices.'
                      : 'Choose Individual Homeowner or Builder / Contractor account.'}
                  </p>

                  <div className="grid grid-cols-2 gap-1 p-1 bg-black/25 rounded-xl mt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError(null);
                      }}
                      className={`min-h-[40px] text-xs font-semibold rounded-lg transition-colors ${
                        authMode === 'login' ? 'bg-white text-slate-900' : 'text-slate-300'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError(null);
                      }}
                      className={`min-h-[40px] text-xs font-semibold rounded-lg transition-colors ${
                        authMode === 'register' ? 'bg-white text-slate-900' : 'text-slate-300'
                      }`}
                    >
                      Register
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-4 flex-1">
                  {authError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                      {authError}
                    </div>
                  )}

                  {authMode === 'login' ? (
                    <>
                      <form onSubmit={handleLogin} className="space-y-3 text-xs">
                        <div>
                          <label className="block font-medium text-slate-700 mb-1">
                            Mobile Number
                          </label>
                          <input
                            required
                            type="tel"
                            value={loginMobile}
                            onChange={(e) => setLoginMobile(e.target.value)}
                            placeholder="10-digit mobile number"
                            className="w-full min-h-[46px] px-3.5 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:outline-none focus:border-blue-600"
                          />
                        </div>
                        <div>
                          <label className="block font-medium text-slate-700 mb-1">Password</label>
                          <input
                            required
                            type="password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="Enter password"
                            className="w-full min-h-[46px] px-3.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full min-h-[48px] bg-brand text-white rounded-xl text-sm font-semibold shadow-sm"
                        >
                          Sign In to App
                        </button>
                      </form>

                      <div className="pt-3 border-t border-slate-200 space-y-2">
                        <p className="text-[11px] font-medium text-slate-500">
                          Quick Demo Sign-In (Individual vs Builder)
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          <button
                            type="button"
                            onClick={() => loginCustomer('9841073291', '1234')}
                            className="w-full min-h-[48px] px-3.5 py-2 bg-white border border-slate-200 hover:border-blue-400 rounded-xl text-left flex items-center justify-between"
                          >
                            <div>
                              <p className="text-xs font-semibold text-slate-900">
                                Raghavan Iyer · Individual
                              </p>
                              <p className="text-[11px] font-mono text-slate-500">
                                9841073291 · Mylapore, Chennai
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          </button>
                          <button
                            type="button"
                            onClick={() => loginCustomer('9840219000', '1234')}
                            className="w-full min-h-[48px] px-3.5 py-2 bg-white border border-slate-200 hover:border-blue-400 rounded-xl text-left flex items-center justify-between"
                          >
                            <div>
                              <p className="text-xs font-semibold text-slate-900">
                                Dakshin Infra · Builder Portal
                              </p>
                              <p className="text-[11px] font-mono text-slate-500">
                                9840219000 · Multi-Site Projects
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <form onSubmit={handleRegister} className="space-y-3 text-xs pb-6">
                      <div>
                        <label className="block font-semibold text-slate-800 mb-1.5">
                          Select Account Type
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setRegType('Individual')}
                            className={`p-3 rounded-xl border text-left transition-colors ${
                              regType === 'Individual'
                                ? 'bg-brand-soft border-brand text-slate-900'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <User className="w-4 h-4 mb-1 text-brand" />
                            <p className="font-semibold text-xs">Normal Customer</p>
                            <p className="text-[11px] text-slate-500">Home / Residential</p>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRegType('Builder')}
                            className={`p-3 rounded-xl border text-left transition-colors ${
                              regType === 'Builder' || regType === 'Contractor'
                                ? 'bg-brand-soft border-brand text-slate-900'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <Building2 className="w-4 h-4 mb-1 text-brand" />
                            <p className="font-semibold text-xs">Builder / Contractor</p>
                            <p className="text-[11px] text-slate-500">Projects & Sites</p>
                          </button>
                        </div>
                      </div>

                      {regType !== 'Individual' && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            required
                            value={regCompany}
                            onChange={(e) => setRegCompany(e.target.value)}
                            placeholder="Builder / Company Name"
                            className="col-span-2 min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                          />
                          <input
                            value={regGstin}
                            onChange={(e) => setRegGstin(e.target.value)}
                            placeholder="GSTIN (Optional)"
                            className="min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl font-mono"
                          />
                          <select
                            value={regType}
                            onChange={(e) =>
                              setRegType(e.target.value as 'Builder' | 'Contractor')
                            }
                            className="min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                          >
                            <option value="Builder">Builder</option>
                            <option value="Contractor">Contractor</option>
                          </select>
                        </div>
                      )}

                      <input
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={
                          regType === 'Individual' ? 'Full Name' : 'Contact Person Name'
                        }
                        className="w-full min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          required
                          type="tel"
                          value={regMobile}
                          onChange={(e) => setRegMobile(e.target.value)}
                          placeholder="Mobile Number"
                          className="min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl font-mono"
                        />
                        <input
                          required
                          type="password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Create Password"
                          className="min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <input
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Email Address (Optional)"
                        className="w-full min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          value={regAddress}
                          onChange={(e) => setRegAddress(e.target.value)}
                          placeholder="Door & Street"
                          className="col-span-2 min-h-[44px] px-3 bg-white border border-slate-200 rounded-xl"
                        />
                        <select
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          className="min-h-[44px] px-2 bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="Chennai">Chennai</option>
                          <option value="Coimbatore">Coimbatore</option>
                          <option value="Madurai">Madurai</option>
                          <option value="Tiruchirappalli">Trichy</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="w-full min-h-[48px] bg-brand text-white rounded-xl text-sm font-semibold"
                      >
                        Register & Continue
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              /* LOGGED-IN NATIVE MOBILE APP EXPERIENCE */
              <>
                <div className="flex-1 overflow-y-auto bg-slate-50 pb-20">
                  {tab === 'home' && (
                    <div className="space-y-5">
                      {/* Rich Curved Mobile App Header */}
                      <div className="bg-brand-gradient text-white px-5 pt-4 pb-6 rounded-b-[28px] space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[11px] text-white/75">
                                {customer.customerType} Account
                              </p>
                              <p className="text-xs font-semibold truncate">
                                {customer.area}, {customer.city}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setTab('profile')}
                            className="w-9 h-9 rounded-full bg-white/20 border border-white/25 text-white text-xs font-bold flex items-center justify-center shrink-0"
                            aria-label="Open profile"
                          >
                            {customer.name.slice(0, 2).toUpperCase()}
                          </button>
                        </div>

                        <div>
                          <h2 className="text-lg font-bold tracking-tight">
                            Hello, {customer.name.split(' ')[0]}
                          </h2>
                          <p className="text-xs text-white/80 mt-0.5">
                            {isBuilder
                              ? 'Manage site MEP works, technician visits & project billing.'
                              : 'Book certified Electrical, Lift, Inverter & Plumbing technicians.'}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                          <div className="bg-black/20 border border-white/10 rounded-2xl p-3">
                            <span className="text-[11px] text-white/75">Active Bookings</span>
                            <p className="text-lg font-mono font-bold tabular-nums mt-0.5">
                              {myBookings.filter((b) => b.status !== 'Closed').length}
                            </p>
                          </div>
                          <div className="bg-black/20 border border-white/10 rounded-2xl p-3">
                            <span className="text-[11px] text-white/75">Balance Due</span>
                            <p className="text-lg font-mono font-bold tabular-nums text-amber-300 mt-0.5">
                              {formatINR(totalPendingBalance)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 space-y-5">
                        {/* 2x2 Visual Service Category Tiles */}
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <h3 className="text-xs font-bold text-slate-900">
                              Book a Service
                            </h3>
                            <span className="text-[11px] text-slate-500">Tap to schedule</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {SERVICE_TILES.map((tile) => {
                              const Icon = tile.icon;
                              return (
                                <button
                                  key={tile.name}
                                  type="button"
                                  onClick={() => openBookSheet(tile.name)}
                                  className="p-3.5 bg-white border border-slate-200 rounded-2xl text-left hover:border-blue-400 active:scale-[0.98] transition-all"
                                >
                                  <div
                                    className={`w-10 h-10 rounded-xl ${tile.accentBg} ${tile.accentText} flex items-center justify-center mb-2.5`}
                                  >
                                    <Icon className="w-5 h-5" />
                                  </div>
                                  <p className="text-xs font-bold text-slate-900">{tile.name}</p>
                                  <p className="text-[11px] text-slate-500 mt-0.5">
                                    {tile.subtitle}
                                  </p>
                                  <p className="text-[11px] font-mono font-semibold text-brand mt-1.5">
                                    {tile.rate}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Builder Active Projects Preview */}
                        {isBuilder && myProjects.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-bold text-slate-900">
                                Construction Sites Progress
                              </h3>
                              <button
                                type="button"
                                onClick={() => setTab('activity')}
                                className="text-xs font-semibold text-brand"
                              >
                                View All
                              </button>
                            </div>
                            {myProjects.map((prj) => (
                              <div
                                key={prj.id}
                                className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                              >
                                {prj.photoUrl && (
                                  <ImageWithFallback
                                    src={prj.photoUrl}
                                    alt={prj.projectName}
                                    className="w-full h-28 object-cover"
                                  />
                                )}
                                <div className="p-3.5 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <p className="text-xs font-bold text-slate-900">
                                      {prj.projectName}
                                    </p>
                                    <StatusText status={prj.status} />
                                  </div>
                                  {prj.sites.map((site) => (
                                    <div key={site.id} className="space-y-1">
                                      <div className="flex justify-between text-[11px]">
                                        <span className="text-slate-700 truncate pr-2">
                                          {site.siteName}
                                        </span>
                                        <span className="font-mono font-semibold text-brand">
                                          {site.workProgress}%
                                        </span>
                                      </div>
                                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-brand rounded-full"
                                          style={{ width: `${site.workProgress}%` }}
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Live Service Tracking Stepper */}
                        <div className="space-y-2.5">
                          <h3 className="text-xs font-bold text-slate-900">
                            Live Service Tracker
                          </h3>
                          {myBookings.length === 0 ? (
                            <div className="p-5 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                              No service bookings yet. Tap any service category above to book.
                            </div>
                          ) : (
                            myBookings.slice(0, 2).map((job) => {
                              const step = jobStageStep(job.status);
                              const leadTech = state.employees.find((e) =>
                                job.assignedEmployeeIds.includes(e.id)
                              );
                              return (
                                <div
                                  key={job.id}
                                  className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3"
                                >
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-mono font-semibold text-slate-900">
                                      {job.id} · {job.serviceCategory}
                                    </span>
                                    <StatusText status={job.status} />
                                  </div>
                                  <p className="text-xs text-slate-700 line-clamp-2">
                                    {job.workDescription}
                                  </p>

                                  {/* 4-Step Progress Bar */}
                                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                                    {['Booked', 'Assigned', 'On Site', 'Done'].map((lbl, idx) => (
                                      <div key={lbl} className="space-y-1">
                                        <div
                                          className={`h-1.5 rounded-full ${
                                            idx + 1 <= step ? 'bg-brand' : 'bg-slate-200'
                                          }`}
                                        />
                                        <p className="text-[10px] text-center text-slate-500">
                                          {lbl}
                                        </p>
                                      </div>
                                    ))}
                                  </div>

                                  {leadTech && (
                                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                                      <div>
                                        <p className="font-semibold text-slate-900">
                                          {leadTech.name}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                          {leadTech.role}
                                        </p>
                                      </div>
                                      <span className="px-2.5 py-1.5 bg-slate-100 rounded-lg font-mono text-[11px] text-slate-800 inline-flex items-center gap-1">
                                        <Phone className="w-3 h-3 text-brand" />
                                        {leadTech.phone.slice(-10)}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === 'activity' && (
                    <div className="p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">
                          {isBuilder ? 'Projects & Site Jobs' : 'My Service Bookings'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => openBookSheet('Electrical')}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-brand rounded-xl inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Book</span>
                        </button>
                      </div>

                      {isBuilder && myProjects.length > 0 && (
                        <div className="space-y-3">
                          {myProjects.map((prj) => (
                            <div
                              key={prj.id}
                              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[11px] font-mono text-slate-500">
                                    {prj.id}
                                  </span>
                                  <h3 className="text-sm font-bold text-slate-900">
                                    {prj.projectName}
                                  </h3>
                                </div>
                                <StatusText status={prj.status} />
                              </div>
                              <div className="divide-y divide-slate-100">
                                {prj.sites.map((site) => (
                                  <div key={site.id} className="py-2.5 flex justify-between gap-3">
                                    <div className="text-xs">
                                      <p className="font-semibold text-slate-900">
                                        {site.siteName}
                                      </p>
                                      <p className="text-slate-500">{site.serviceSummary}</p>
                                    </div>
                                    <span className="font-mono text-xs font-bold text-blue-700 shrink-0">
                                      {site.workProgress}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="space-y-2.5">
                        {myBookings.map((job) => (
                          <div
                            key={job.id}
                            className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-semibold text-slate-900">
                                {job.id} · {job.serviceCategory}
                              </span>
                              <StatusText status={job.status} />
                            </div>
                            <p className="text-slate-800">{job.workDescription}</p>
                            {job.workPhotos.length > 0 && (
                              <div className="grid grid-cols-2 gap-2 pt-1">
                                {job.workPhotos.map((wp) => (
                                  <ImageWithFallback
                                    key={wp.id}
                                    src={wp.url}
                                    alt={wp.caption}
                                    className="w-full h-20 object-cover rounded-xl"
                                  />
                                ))}
                              </div>
                            )}
                            <div className="flex justify-between text-slate-500 pt-1">
                              <span>Date: {job.preferredDate}</span>
                              <span className="font-mono font-semibold text-slate-900">
                                {formatINR(job.agreedAmount)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {tab === 'billing' && (
                    <div className="p-4 space-y-4">
                      <div className="bg-brand-gradient text-white rounded-2xl p-4 space-y-3">
                        <span className="text-xs text-white/80">Payment Summary</span>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-[11px] text-white/75">Paid to Date</p>
                            <p className="text-base font-mono font-bold text-emerald-300 tabular-nums">
                              {formatINR(totalPaid)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-white/75">Pending Balance</p>
                            <p className="text-base font-mono font-bold text-amber-300 tabular-nums">
                              {formatINR(totalPendingBalance)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="text-xs font-bold text-slate-900">
                          GST Tax Invoices ({myInvoices.length})
                        </h3>
                        {myInvoices.map((inv) => (
                          <div
                            key={inv.id}
                            className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2.5 text-xs"
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-mono font-bold text-slate-900">{inv.id}</span>
                              <StatusText status={inv.status} />
                            </div>
                            <p className="text-slate-700">{inv.serviceDescription}</p>
                            <div className="flex justify-between font-mono tabular-nums pt-1 border-t border-slate-100">
                              <span>Total: {formatINR(inv.totalAmount)}</span>
                              <span className="font-semibold text-amber-700">
                                Due: {formatINR(inv.balanceAmount)}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setPreviewInvoice(inv)}
                                className="min-h-[42px] bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-semibold"
                              >
                                Share / PDF
                              </button>
                              {inv.balanceAmount > 0 ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordCustomerPayment({
                                      invoiceId: inv.id,
                                      amount: inv.balanceAmount,
                                      mode: 'UPI',
                                      reference: `UPI-${Date.now().toString().slice(-6)}`,
                                      receivedBy: 'Customer App UPI',
                                    })
                                  }
                                  className="min-h-[42px] bg-brand text-white rounded-xl font-semibold inline-flex items-center justify-center gap-1.5"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                  <span>Pay Now</span>
                                </button>
                              ) : (
                                <div className="min-h-[42px] flex items-center justify-center text-emerald-700 font-semibold">
                                  Fully Paid
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {myEstimates.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-xs font-bold text-slate-900">
                            Estimates ({myEstimates.length})
                          </h3>
                          {myEstimates.map((est) => (
                            <div
                              key={est.id}
                              className="p-3.5 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-xs"
                            >
                              <div>
                                <p className="font-mono font-semibold text-slate-900">{est.id}</p>
                                <p className="text-slate-500 truncate max-w-[180px]">
                                  {est.description}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setPreviewEstimate(est)}
                                className="px-3 py-2 text-blue-700 font-semibold"
                              >
                                {formatINR(est.totalAmount)} · View
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {tab === 'profile' && (
                    <div className="p-4 space-y-4">
                      {/* Customer Profile Header Card */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3.5">
                        <div className="w-14 h-14 rounded-2xl bg-brand text-white font-bold text-lg flex items-center justify-center shrink-0">
                          {customer.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-mono text-slate-500">
                            {customer.id} · {customer.customerType}
                          </p>
                          <h2 className="text-sm font-bold text-slate-900 truncate">
                            {customer.name}
                          </h2>
                          <p className="text-xs font-mono text-slate-600 mt-0.5">
                            +91 {customer.mobile.slice(-10)}
                          </p>
                        </div>
                      </div>

                      {/* Account Details */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
                        <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-brand" />
                          <span>Account Profile</span>
                        </h3>
                        <div className="grid grid-cols-2 gap-y-2 pt-1">
                          <span className="text-slate-500">Account Category</span>
                          <span className="font-semibold text-slate-900 text-right">
                            {customer.customerType}
                          </span>
                          <span className="text-slate-500">Email</span>
                          <span className="text-slate-800 text-right truncate">
                            {customer.email || 'Not added'}
                          </span>
                          {customer.gstin && (
                            <>
                              <span className="text-slate-500">Company GSTIN</span>
                              <span className="font-mono text-slate-900 text-right">
                                {customer.gstin}
                              </span>
                            </>
                          )}
                          <span className="text-slate-500">Primary City</span>
                          <span className="text-slate-900 text-right">{customer.city}</span>
                        </div>
                      </div>

                      {/* Saved Service Addresses */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-slate-900">Saved Service Addresses</h3>
                          <button
                            type="button"
                            onClick={() => setShowAddAddress((v) => !v)}
                            className="text-blue-700 font-semibold"
                          >
                            + Add
                          </button>
                        </div>
                        {showAddAddress && (
                          <div className="flex gap-2">
                            <input
                              value={newAddressText}
                              onChange={(e) => setNewAddressText(e.target.value)}
                              placeholder="Enter new site / home address"
                              className="flex-1 px-3 py-2 border border-slate-200 rounded-xl"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!newAddressText.trim()) return;
                                addCustomerAddress(customer.id, newAddressText.trim());
                                setNewAddressText('');
                                setShowAddAddress(false);
                              }}
                              className="px-3 py-2 bg-blue-700 text-white rounded-xl font-semibold"
                            >
                              Save
                            </button>
                          </div>
                        )}
                        <div className="divide-y divide-slate-100">
                          {(
                            customer.savedAddresses || [
                              `${customer.doorStreet}, ${customer.area}, ${customer.city}`,
                            ]
                          ).map((addr, idx) => (
                            <p key={idx} className="py-2 text-slate-700 leading-relaxed">
                              {addr}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Complaints Support Card */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-slate-900">
                            Support & Complaints ({myComplaints.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() => setComplaintSheetOpen(true)}
                            className="px-3 py-1.5 bg-amber-50 text-amber-800 font-semibold rounded-lg"
                          >
                            Raise Complaint
                          </button>
                        </div>
                        {myComplaints.map((c) => (
                          <div key={c.id} className="pt-2 border-t border-slate-100 space-y-1">
                            <div className="flex justify-between">
                              <span className="font-mono font-semibold text-slate-900">
                                {c.id}
                              </span>
                              <StatusText status={c.status} />
                            </div>
                            <p className="text-slate-600">{c.description}</p>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={logoutCustomer}
                        className="w-full min-h-[46px] bg-white border border-red-200 text-red-700 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out ({customer.name.split(' ')[0]})</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Native Bottom Tab Bar */}
                <nav className="absolute bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center">
                  {[
                    { id: 'home' as CustTab, label: 'Home', icon: Home },
                    {
                      id: 'activity' as CustTab,
                      label: isBuilder ? 'Projects' : 'Bookings',
                      icon: Building2,
                    },
                    { id: 'billing' as CustTab, label: 'Billing', icon: FileText },
                    { id: 'profile' as CustTab, label: 'Profile', icon: User },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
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

                {/* Bottom Sheet: Book Service */}
                {bookingSheetOpen && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] flex items-end">
                    <form
                      onSubmit={handleBookService}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-3.5 text-xs shadow-2xl"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">
                          Book {bookCategory} Service
                        </h3>
                        <button
                          type="button"
                          onClick={() => setBookingSheetOpen(false)}
                          className="p-1 text-slate-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <select
                        value={selectedAddress}
                        onChange={(e) => setSelectedAddress(e.target.value)}
                        className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        {(
                          customer.savedAddresses || [
                            `${customer.doorStreet}, ${customer.area}, ${customer.city}`,
                          ]
                        ).map((addr, i) => (
                          <option key={i} value={addr}>
                            {addr}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={bookDate}
                        onChange={(e) => setBookDate(e.target.value)}
                        className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                      <textarea
                        required
                        rows={2}
                        value={bookDesc}
                        onChange={(e) => setBookDesc(e.target.value)}
                        placeholder={`Describe your ${bookCategory} work requirement...`}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                      <button
                        type="submit"
                        className="w-full min-h-[48px] bg-brand text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
                      >
                        <CalendarPlus className="w-4 h-4" />
                        <span>Confirm Service Booking</span>
                      </button>
                    </form>
                  </div>
                )}

                {/* Bottom Sheet: Raise Complaint */}
                {complaintSheetOpen && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] flex items-end">
                    <form
                      onSubmit={handleComplaintSubmit}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-3.5 text-xs shadow-2xl"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          <span>Register Complaint</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => setComplaintSheetOpen(false)}
                          className="p-1 text-slate-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={compCategory}
                          onChange={(e) => setCompCategory(e.target.value as ServiceCategoryName)}
                          className="min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl"
                        >
                          <option value="Electrical">Electrical</option>
                          <option value="Lift">Lift</option>
                          <option value="Inverter">Inverter</option>
                          <option value="Plumbing">Plumbing</option>
                        </select>
                        <select
                          value={compPriority}
                          onChange={(e) =>
                            setCompPriority(e.target.value as 'Normal' | 'High' | 'Critical')
                          }
                          className="min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl"
                        >
                          <option value="Normal">Normal</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>
                      <textarea
                        required
                        rows={2}
                        value={compDesc}
                        onChange={(e) => setCompDesc(e.target.value)}
                        placeholder="Describe the issue..."
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                      <button
                        type="submit"
                        className="w-full min-h-[48px] bg-brand text-white rounded-xl font-semibold text-sm"
                      >
                        Submit Complaint
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </AndroidPhoneFrame>
        </div>

        {/* Right: Desktop Connected Office & Notification Inspector */}
        <div className="hidden lg:block lg:col-span-7 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Customer & Builder Mobile Portal Sync
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Customers self-register & choose Normal Customer or Builder/Contractor. Every
                  booking, payment, and complaint updates Office Admin live.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlatformView('employee_app')}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                >
                  Open Employee App
                </button>
                <button
                  type="button"
                  onClick={() => setPlatformView('web_admin')}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
                >
                  Back to Office Admin
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
                <span className="text-slate-500">Session Status</span>
                <p className="font-semibold text-slate-900 mt-1">
                  {customer ? customer.name : 'Signed Out (Auth Screen)'}
                </p>
                <p className="text-slate-500 mt-0.5">
                  {customer ? customer.customerType : 'Login or Register on Android'}
                </p>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
                <span className="text-slate-500">Registered Customers</span>
                <p className="text-lg font-mono font-bold text-blue-700 mt-1 tabular-nums">
                  {state.customers.length}
                </p>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50">
                <span className="text-slate-500">Total Bookings</span>
                <p className="text-lg font-mono font-bold text-emerald-700 mt-1 tabular-nums">
                  {state.bookings.length}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                <span>Live Notifications & Cross-App Events</span>
              </h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-[420px] overflow-y-auto">
                {state.notifications.slice(0, 8).map((n) => (
                  <div key={n.id} className="p-3.5 text-xs">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="font-medium text-emerald-700">
                        {n.channel} · {n.recipient}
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

      <InvoicePreviewModal
        invoice={previewInvoice}
        estimate={previewEstimate}
        onClose={() => {
          setPreviewInvoice(null);
          setPreviewEstimate(null);
        }}
      />
    </div>
  );
};
