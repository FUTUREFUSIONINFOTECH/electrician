import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  LogOut,
  Monitor,
  Package,
  PackageCheck,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Search,
  Send,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Star,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { APP_LOGO_URL, COMPANY_INFO, DEMO_IMAGES } from '../../data/seedData';
import { ProductItem, ProductRequest, PurchaseOrder } from '../../types/system';
import { AndroidPhoneFrame } from '../shared/DeviceFrames';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { formatINR, StatusText } from '../shared/StatusText';

type PurMobileTab = 'home' | 'requests' | 'pos' | 'catalogue' | 'suppliers';
type VendorSubView = 'vendors' | 'local_bills' | 'payables';

const STOCK_CATEGORIES: ('All' | ProductItem['category'])[] = [
  'All',
  'Electrical Materials',
  'Wires and Cables',
  'Lift Components',
  'Inverter Equipment',
  'Batteries',
  'Plumbing Materials',
];

export const PurchaseMobileApp: React.FC = () => {
  const {
    state,
    loggedInPurchaseUserId,
    loginPurchaseOfficer,
    logoutPurchaseOfficer,
    setPlatformView,
    approveProductRequestToPurchase,
    rejectProductRequest,
    sendRfqToSuppliers,
    addOrUpdateSupplierQuote,
    createPurchaseOrder,
    markPurchaseDelivered,
    submitProductRequest,
    addProduct,
    adjustProductStock,
    addSupplier,
    toggleSupplierApproval,
    uploadLocalPurchaseBill,
    demoResetCount,
    resetDemoData,
  } = useSystem();

  // Super Admin-issued Purchase Login state (No self-registration!)
  const purchaseUsers = useMemo(
    () => state.webUsers.filter((u) => u.role === 'purchase' && u.active),
    [state.webUsers]
  );

  const [loginIdentifier, setLoginIdentifier] = useState(
    purchaseUsers[0]?.username || 'purchase_mgr'
  );
  const [loginPassword, setLoginPassword] = useState(purchaseUsers[0]?.password || 'pur@101');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const activeOfficer = useMemo(() => {
    if (!loggedInPurchaseUserId) return null;
    if (state.superAdmin && state.superAdmin.id === loggedInPurchaseUserId) {
      return {
        id: state.superAdmin.id,
        name: state.superAdmin.name,
        username: state.superAdmin.email,
        roleLabel: 'Super Admin',
      };
    }
    const found = state.webUsers.find(
      (u) => u.id === loggedInPurchaseUserId && u.role === 'purchase' && u.active
    );
    if (!found) return null;
    return {
      id: found.id,
      name: found.name,
      username: found.username,
      roleLabel: 'Purchase Dept',
    };
  }, [loggedInPurchaseUserId, state.superAdmin, state.webUsers]);

  const [tab, setTab] = useState<PurMobileTab>('home');
  const [reqFilter, setReqFilter] = useState<'All' | 'Pending' | 'RFQ' | 'Ordered'>('All');
  const [poFilter, setPoFilter] = useState<'All' | 'Open' | 'Delivered'>('All');
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [searchSku, setSearchSku] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | ProductItem['category']>('All');
  const [vendorSubView, setVendorSubView] = useState<VendorSubView>('vendors');

  useEffect(() => {
    if (demoResetCount > 0) {
      setSelectedReqId(null);
      setPreviewPo(null);
      setTab('home');
    }
  }, [demoResetCount]);

  // Raise Request Sheet
  const [showRequestSheet, setShowRequestSheet] = useState(false);
  const [reqProductId, setReqProductId] = useState<string>(state.products[0]?.id || '');
  const [reqQty, setReqQty] = useState<number>(4);
  const [reqUrgency, setReqUrgency] = useState<ProductRequest['urgency']>('Urgent');
  const [reqJobId, setReqJobId] = useState<string>(state.bookings[0]?.id || '');
  const [reqReason, setReqReason] = useState<string>('Mobile procurement restock request');
  const [reqAutoApprove, setReqAutoApprove] = useState<boolean>(true);

  // Outside / Local Market Purchase Bill Sheet
  const [showLocalBillSheet, setShowLocalBillSheet] = useState(false);
  const [billPhotoPreview, setBillPhotoPreview] = useState<string>(DEMO_IMAGES.localBill);
  const [billShopName, setBillShopName] = useState('');
  const [billNumber, setBillNumber] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billJobId, setBillJobId] = useState('');
  const [billRemarks, setBillRemarks] = useState('');
  const [paidPersonally, setPaidPersonally] = useState(false);

  // Send RFQ Sheet
  const [rfqTargetReq, setRfqTargetReq] = useState<ProductRequest | null>(null);
  const [rfqSupplierIds, setRfqSupplierIds] = useState<string[]>([]);

  // Enter Quote Sheet
  const [quoteModalReq, setQuoteModalReq] = useState<ProductRequest | null>(null);
  const [qSupplierId, setQSupplierId] = useState<string>(state.suppliers[0]?.id || '');
  const [qUnitPrice, setQUnitPrice] = useState<number>(2300);
  const [qTaxPercent, setQTaxPercent] = useState<number>(18);
  const [qDeliveryTime, setQDeliveryTime] = useState<string>('Same Day (4 hrs)');

  // Add Product SKU Sheet
  const [showAddProductSheet, setShowAddProductSheet] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'Electrical Materials' as ProductItem['category'],
    brand: '',
    modelNumber: '',
    specifications: '',
    unit: 'Nos',
    hsnCode: '8536',
    stockQty: 10,
    reorderLevel: 5,
    standardPrice: 1200,
    preferredSupplierId: state.suppliers[0]?.id || 'SUP-01',
    imageUrl: '',
  });

  // Add Supplier Sheet
  const [showAddSupplierSheet, setShowAddSupplierSheet] = useState(false);
  const [supForm, setSupForm] = useState({
    name: '',
    contactNumber: '',
    email: '',
    city: 'Chennai',
    gstin: '',
    paymentTerms: 'Net 15 Days',
  });

  // PO Document Sheet
  const [previewPo, setPreviewPo] = useState<PurchaseOrder | null>(null);

  const approvedSuppliers = state.suppliers.filter((s) => s.approved);
  const pendingApprovals = state.productRequests.filter(
    (r) => r.status === 'Pending Admin Review'
  );
  const openRfqs = state.productRequests.filter(
    (r) =>
      r.status === 'Price Comparison' ||
      r.status === 'Sent to Purchase Department' ||
      r.status === 'Awaiting Approval'
  );
  const openPos = state.purchaseOrders.filter((po) => po.status !== 'Delivered');
  const lowStockProducts = state.products.filter((p) => p.stockQty <= p.reorderLevel);
  const totalPoSpend = state.purchaseOrders.reduce((sum, po) => sum + po.totalAmount, 0);
  const pendingLocalBills = state.localPurchases.filter(
    (l) => l.status === 'Pending Accounts Review'
  ).length;

  const selectedReq = selectedReqId
    ? state.productRequests.find((r) => r.id === selectedReqId) || null
    : null;

  const filteredRequests = state.productRequests.filter((r) => {
    if (reqFilter === 'Pending') return r.status === 'Pending Admin Review';
    if (reqFilter === 'RFQ')
      return (
        r.status === 'Price Comparison' ||
        r.status === 'Sent to Purchase Department' ||
        r.status === 'Awaiting Approval'
      );
    if (reqFilter === 'Ordered') return r.status === 'Ordered' || r.status === 'Delivered';
    return true;
  });

  const filteredPos = state.purchaseOrders.filter((po) => {
    if (poFilter === 'Open') return po.status !== 'Delivered';
    if (poFilter === 'Delivered') return po.status === 'Delivered';
    return true;
  });

  const filteredProducts = state.products.filter((p) => {
    const matchesCat = catFilter === 'All' || p.category === catFilter;
    const q = searchSku.toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = loginPurchaseOfficer(loginIdentifier, loginPassword);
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

  const handleOutsidePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOfficer) return;
    uploadLocalPurchaseBill({
      employeeId: activeOfficer.id,
      billPhotoUrl: billPhotoPreview,
      shopName: billShopName.trim() || undefined,
      billNumber: billNumber.trim() || undefined,
      amount: billAmount ? Number(billAmount) : undefined,
      serviceJobId: billJobId || undefined,
      remarks: billRemarks.trim() || 'Outside market hardware purchase by Purchase Dept',
      paidPersonally,
    });
    setBillShopName('');
    setBillNumber('');
    setBillAmount('');
    setBillRemarks('');
    setShowLocalBillSheet(false);
    setTab('suppliers');
    setVendorSubView('local_bills');
  };

  const openRequestForProduct = (prod: ProductItem) => {
    setReqProductId(prod.id);
    setReqQty(Math.max(1, prod.reorderLevel));
    setReqReason(`Replenish ${prod.name} (${prod.stockQty} ${prod.unit} left)`);
    setShowRequestSheet(true);
  };

  const handleRaiseRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = state.products.find((p) => p.id === reqProductId);
    if (!prod || !activeOfficer) return;
    submitProductRequest({
      productId: prod.id,
      employeeId: activeOfficer.id,
      serviceJobId: reqJobId || undefined,
      productName: prod.name,
      category: prod.category,
      brandModel: `${prod.brand} ${prod.modelNumber}`,
      quantity: reqQty,
      unit: prod.unit,
      urgency: reqUrgency,
      requiredDate: '2026-12-16',
      reason: reqReason,
      autoApprove: reqAutoApprove,
    });
    setShowRequestSheet(false);
    setTab('requests');
  };

  const openRfqSheet = (req: ProductRequest) => {
    const matching = approvedSuppliers
      .filter((s) => s.suppliedCategories.includes(req.category))
      .map((s) => s.id);
    setRfqSupplierIds(
      matching.length > 0 ? matching : approvedSuppliers.slice(0, 3).map((s) => s.id)
    );
    setRfqTargetReq(req);
  };

  const handleSendRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqTargetReq || rfqSupplierIds.length === 0) return;
    sendRfqToSuppliers(rfqTargetReq.id, rfqSupplierIds);
    setRfqTargetReq(null);
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteModalReq) return;
    const sup = state.suppliers.find((s) => s.id === qSupplierId);
    if (!sup) return;
    addOrUpdateSupplierQuote(quoteModalReq.id, {
      supplierId: sup.id,
      supplierName: sup.name,
      unitPrice: qUnitPrice,
      taxPercent: qTaxPercent,
      availability: 'In Stock',
      deliveryTime: qDeliveryTime,
      warranty: '2 Years OEM',
    });
    setQuoteModalReq(null);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) return;
    addProduct(prodForm);
    setShowAddProductSheet(false);
    setProdForm({
      name: '',
      category: 'Electrical Materials',
      brand: '',
      modelNumber: '',
      specifications: '',
      unit: 'Nos',
      hsnCode: '8536',
      stockQty: 10,
      reorderLevel: 5,
      standardPrice: 1200,
      preferredSupplierId: state.suppliers[0]?.id || 'SUP-01',
      imageUrl: '',
    });
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supForm.name.trim()) return;
    addSupplier({
      name: supForm.name,
      contactNumber: supForm.contactNumber || '+91 98400 00000',
      whatsapp: supForm.contactNumber || '+91 98400 00000',
      email: supForm.email || 'orders@supplier.in',
      city: supForm.city,
      gstin: supForm.gstin || '33AAAAB1234C1Z5',
      category: 'Electrical & MEP Supplies',
      suppliedCategories: ['Electrical Materials', 'Wires and Cables', 'Plumbing Materials'],
      paymentTerms: supForm.paymentTerms,
      leadTimeDays: 1,
      rating: 4.7,
      approved: true,
    });
    setShowAddSupplierSheet(false);
    setSupForm({
      name: '',
      contactNumber: '',
      email: '',
      city: 'Chennai',
      gstin: '',
      paymentTerms: 'Net 15 Days',
    });
  };

  return (
    <div className="min-h-screen bg-slate-200/60 lg:p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Purchase Android Mobile Frame */}
        <div className="lg:col-span-5 flex justify-center">
          <AndroidPhoneFrame deviceLabel="Purchase Management Android App">
            {!activeOfficer ? (
              /* SUPER ADMIN-ISSUED PURCHASE LOGIN GATE (NO SELF-REGISTRATION) */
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
                        Office Web App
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
                    <p className="text-[11px] font-medium text-amber-200">Purchase Mobile App</p>
                    <h1 className="text-xl font-bold tracking-tight">Purchase Officer Sign In</h1>
                  </div>
                  <p className="text-xs text-white/80 mt-2 leading-relaxed">
                    Sign in with credentials created by Super Admin to manage RFQs, POs, GRN, and
                    outside market purchases.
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
                        Purchase Username / Email
                      </label>
                      <input
                        required
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="e.g. purchase_mgr"
                        className="w-full min-h-[46px] px-3.5 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Password</label>
                      <div className="relative">
                        <input
                          required
                          type={showPass ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter Super Admin-issued password"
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
                      Sign In to Purchase App
                    </button>
                  </form>

                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Restricted Department Access:</strong> Self-registration is disabled.
                      New Purchase logins are issued exclusively by Super Admin in Office Web App.
                    </p>
                  </div>

                  {/* Quick Demo Login Cards synced with Super Admin credentials */}
                  <div className="pt-2 space-y-2 pb-4">
                    <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-brand" />
                      <span>Active Super Admin-Issued Purchase Logins</span>
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {purchaseUsers.map((usr) => (
                        <button
                          key={usr.id}
                          type="button"
                          onClick={() => loginPurchaseOfficer(usr.username, usr.password)}
                          className="w-full min-h-[50px] px-3.5 py-2 bg-white border border-slate-200 hover:border-blue-400 rounded-xl text-left flex items-center justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {usr.name} · Purchase Dept
                            </p>
                            <p className="text-[11px] font-mono text-slate-500 truncate">
                              @{usr.username} / {usr.password}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      ))}

                      {state.superAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            loginPurchaseOfficer(
                              state.superAdmin!.email,
                              state.superAdmin!.password
                            )
                          }
                          className="w-full min-h-[50px] px-3.5 py-2 bg-slate-900 text-white rounded-xl text-left flex items-center justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">
                              {state.superAdmin.name} · Super Admin
                            </p>
                            <p className="text-[11px] font-mono text-slate-300 truncate">
                              {state.superAdmin.email}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* LOGGED-IN PURCHASE MOBILE APP EXPERIENCE */
              <>
                <div className="flex-1 overflow-y-auto bg-slate-50 pb-20">
                  {/* TAB 1: PURCHASE OVERVIEW */}
                  {tab === 'home' && (
                    <div className="space-y-4">
                      <div className="bg-brand-gradient text-white px-5 pt-4 pb-6 rounded-b-[28px] space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] text-amber-200 font-medium truncate">
                              SERVICE MANAGEMENT SYSTEM · {activeOfficer.roleLabel}
                            </p>
                            <h1 className="text-lg font-bold tracking-tight truncate">
                              {activeOfficer.name}
                            </h1>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={resetDemoData}
                              title="Reset Demo Data"
                              className="px-2 py-1.5 rounded-xl bg-white/15 border border-white/25 text-[11px] font-semibold text-amber-200 hover:text-white inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Reset</span>
                            </button>
                            <button
                              type="button"
                              onClick={logoutPurchaseOfficer}
                              className="px-2.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-[11px] font-medium text-white shrink-0 inline-flex items-center gap-1"
                              title="Sign out"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>Sign Out</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setReqFilter('Pending');
                              setTab('requests');
                            }}
                            className="bg-black/20 border border-white/10 rounded-xl p-2 text-left"
                          >
                            <span className="text-[10px] text-white/75 block">Approve</span>
                            <p className="text-base font-mono font-bold text-amber-300 tabular-nums">
                              {pendingApprovals.length}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReqFilter('RFQ');
                              setTab('requests');
                            }}
                            className="bg-black/20 border border-white/10 rounded-xl p-2 text-left"
                          >
                            <span className="text-[10px] text-white/75 block">RFQs</span>
                            <p className="text-base font-mono font-bold text-white tabular-nums">
                              {openRfqs.length}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab('pos')}
                            className="bg-black/20 border border-white/10 rounded-xl p-2 text-left"
                          >
                            <span className="text-[10px] text-white/75 block">Open PO</span>
                            <p className="text-base font-mono font-bold text-emerald-300 tabular-nums">
                              {openPos.length}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab('catalogue')}
                            className="bg-black/20 border border-white/10 rounded-xl p-2 text-left"
                          >
                            <span className="text-[10px] text-white/75 block">Low SKU</span>
                            <p className="text-base font-mono font-bold text-red-300 tabular-nums">
                              {lowStockProducts.length}
                            </p>
                          </button>
                        </div>
                      </div>

                      <div className="px-4 space-y-4">
                        {/* Quick Action Buttons (2x2 Grid including Outside Market Purchase) */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setShowLocalBillSheet(true)}
                            className="min-h-[54px] p-3 bg-brand text-white rounded-2xl text-left flex items-center gap-2.5"
                          >
                            <Camera className="w-5 h-5 shrink-0" />
                            <div>
                              <p className="text-xs font-bold">Outside Purchase</p>
                              <p className="text-[10px] text-white/80">Upload market bill</p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowRequestSheet(true)}
                            className="min-h-[54px] p-3 bg-white border border-slate-200 text-slate-900 rounded-2xl text-left flex items-center gap-2.5"
                          >
                            <Plus className="w-5 h-5 text-brand shrink-0" />
                            <div>
                              <p className="text-xs font-bold">New Request</p>
                              <p className="text-[10px] text-slate-500">Raise vendor RFQ</p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab('pos')}
                            className="min-h-[52px] p-3 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-2xl text-left flex items-center gap-2.5"
                          >
                            <PackageCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                            <div>
                              <p className="text-xs font-bold">POs & GRN</p>
                              <p className="text-[10px] text-emerald-700">
                                {openPos.length} awaiting delivery
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTab('suppliers');
                              setVendorSubView('local_bills');
                            }}
                            className="min-h-[52px] p-3 bg-amber-50 border border-amber-200 text-amber-950 rounded-2xl text-left flex items-center gap-2.5"
                          >
                            <Receipt className="w-5 h-5 text-amber-700 shrink-0" />
                            <div>
                              <p className="text-xs font-bold">Local Shop Bills</p>
                              <p className="text-[10px] text-amber-700">
                                {pendingLocalBills} pending review
                              </p>
                            </div>
                          </button>
                        </div>

                        {/* Low Stock Alerts */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                              <span>Low Stock Alerts ({lowStockProducts.length})</span>
                            </h2>
                            <button
                              type="button"
                              onClick={() => setTab('catalogue')}
                              className="text-[11px] font-semibold text-brand"
                            >
                              Catalogue
                            </button>
                          </div>
                          {lowStockProducts.map((prod) => (
                            <div
                              key={prod.id}
                              className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3"
                            >
                              <ImageWithFallback
                                src={prod.imageUrl}
                                alt={prod.name}
                                className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0 flex-1 text-xs">
                                <p className="font-bold text-slate-900 truncate">{prod.name}</p>
                                <p className="text-[11px] text-red-700 font-mono font-semibold mt-0.5">
                                  Only {prod.stockQty} {prod.unit} left (Min {prod.reorderLevel})
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => openRequestForProduct(prod)}
                                className="px-2.5 py-1.5 text-[11px] font-semibold bg-brand text-white rounded-xl shrink-0"
                              >
                                Restock
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Pending Approvals */}
                        {pendingApprovals.length > 0 && (
                          <div className="space-y-2">
                            <h2 className="text-xs font-bold text-slate-900">
                              Awaiting Approval ({pendingApprovals.length})
                            </h2>
                            {pendingApprovals.map((req) => (
                              <div
                                key={req.id}
                                className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2.5 text-xs"
                              >
                                <div className="flex items-center gap-3">
                                  {req.productImageUrl && (
                                    <ImageWithFallback
                                      src={req.productImageUrl}
                                      alt={req.productName}
                                      className="w-11 h-11 rounded-xl object-cover border border-amber-200 shrink-0"
                                    />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="font-mono text-[11px] font-semibold text-slate-700">
                                      {req.id} · {req.urgency}
                                    </p>
                                    <p className="font-bold text-slate-900 truncate">
                                      {req.productName}
                                    </p>
                                    <p className="text-[11px] text-slate-600">
                                      {req.quantity} {req.unit} · {req.employeeName}
                                    </p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => approveProductRequestToPurchase(req.id)}
                                    className="min-h-[38px] bg-brand text-white rounded-xl font-semibold"
                                  >
                                    Approve & Send RFQ
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedReqId(req.id);
                                      setTab('requests');
                                    }}
                                    className="min-h-[38px] bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold"
                                  >
                                    Inspect Details
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Open POs */}
                        <div className="space-y-2">
                          <h2 className="text-xs font-bold text-slate-900">
                            Active Purchase Orders ({openPos.length})
                          </h2>
                          {openPos.map((po) => (
                            <div
                              key={po.poNumber}
                              className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-slate-900">
                                  {po.poNumber}
                                </span>
                                <StatusText status={po.status} />
                              </div>
                              <p className="font-semibold text-slate-900">{po.productName}</p>
                              <p className="text-slate-500">
                                {po.supplierName} ·{' '}
                                <span className="font-mono font-semibold text-slate-800">
                                  {formatINR(po.totalAmount)}
                                </span>
                              </p>
                              <div className="grid grid-cols-2 gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setPreviewPo(po)}
                                  className="min-h-[38px] border border-slate-200 text-slate-700 rounded-xl font-semibold"
                                >
                                  View PO
                                </button>
                                <button
                                  type="button"
                                  onClick={() => markPurchaseDelivered(po.requestId)}
                                  className="min-h-[38px] bg-emerald-700 text-white rounded-xl font-semibold"
                                >
                                  Confirm GRN
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: REQUESTS & 3-SUPPLIER RFQ MATRIX */}
                  {tab === 'requests' && !selectedReq && (
                    <div className="p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-bold text-slate-900">
                            Requests & RFQ Matrix
                          </h2>
                          <p className="text-slate-500">
                            Compare vendor quotes & issue Purchase Orders.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowRequestSheet(true)}
                          className="px-3 py-2 bg-brand text-white rounded-xl font-semibold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>New</span>
                        </button>
                      </div>

                      {/* Filter Chips */}
                      <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {(['All', 'Pending', 'RFQ', 'Ordered'] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setReqFilter(f)}
                            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap ${
                              reqFilter === f
                                ? 'bg-slate-900 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            {f === 'RFQ' ? 'RFQ Compare' : f}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        {filteredRequests.map((req) => {
                          const thumb =
                            req.productImageUrl ||
                            state.products.find((p) => p.id === req.productId)?.imageUrl;
                          return (
                            <button
                              key={req.id}
                              type="button"
                              onClick={() => setSelectedReqId(req.id)}
                              className="w-full text-left p-3.5 bg-white border border-slate-200 hover:border-blue-400 rounded-2xl flex gap-3 transition-colors"
                            >
                              {thumb && (
                                <ImageWithFallback
                                  src={thumb}
                                  alt={req.productName}
                                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                                />
                              )}
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono font-bold text-slate-900">
                                    {req.id}
                                  </span>
                                  <StatusText status={req.status} />
                                </div>
                                <p className="font-bold text-slate-900 truncate">
                                  {req.productName}
                                </p>
                                <p className="text-slate-600">
                                  {req.quantity} {req.unit} · {req.quotes.length} Quotes ·{' '}
                                  <span className="text-amber-700 font-semibold">
                                    {req.urgency}
                                  </span>
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* REQUEST DETAIL + SUPPLIER QUOTE COMPARISON */}
                  {tab === 'requests' && selectedReq && (
                    <div className="space-y-4 text-xs">
                      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-3 h-13 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setSelectedReqId(null)}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-700"
                        >
                          <ArrowLeft className="w-5 h-5" />
                        </button>
                        <span className="text-sm font-bold font-mono text-slate-900">
                          {selectedReq.id}
                        </span>
                        <StatusText status={selectedReq.status} />
                      </div>

                      <div className="px-4 space-y-4 pb-6">
                        <div className="p-4 bg-white border border-slate-200 rounded-2xl flex gap-3">
                          {(selectedReq.productImageUrl ||
                            state.products.find((p) => p.id === selectedReq.productId)
                              ?.imageUrl) && (
                            <ImageWithFallback
                              src={
                                selectedReq.productImageUrl ||
                                state.products.find((p) => p.id === selectedReq.productId)?.imageUrl
                              }
                              alt={selectedReq.productName}
                              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="font-bold text-sm text-slate-900">
                              {selectedReq.productName}
                            </p>
                            <p className="text-slate-600">
                              Qty:{' '}
                              <strong className="font-mono">
                                {selectedReq.quantity} {selectedReq.unit}
                              </strong>{' '}
                              · Due {selectedReq.requiredDate}
                            </p>
                            <p className="text-slate-500 truncate">
                              {selectedReq.deliveryLocation || 'Vadapalani Central Store'}
                            </p>
                          </div>
                        </div>

                        {selectedReq.status === 'Pending Admin Review' && (
                          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl space-y-2.5">
                            <p className="font-bold text-slate-900">Admin Review Gate</p>
                            <p className="text-slate-600">{selectedReq.reason}</p>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => approveProductRequestToPurchase(selectedReq.id)}
                                className="min-h-[42px] bg-brand text-white rounded-xl font-semibold"
                              >
                                Approve & RFQ
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  rejectProductRequest(selectedReq.id, 'Stock sufficient')
                                }
                                className="min-h-[42px] bg-white border border-red-200 text-red-700 rounded-xl font-semibold"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        )}

                        {selectedReq.status !== 'Ordered' &&
                          selectedReq.status !== 'Delivered' &&
                          selectedReq.status !== 'Rejected' && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => openRfqSheet(selectedReq)}
                                className="min-h-[42px] bg-brand-soft border border-brand-soft text-brand rounded-xl font-semibold inline-flex items-center justify-center gap-1.5"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>Send RFQ</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setQuoteModalReq(selectedReq)}
                                className="min-h-[42px] bg-white border border-slate-200 text-slate-800 rounded-xl font-semibold inline-flex items-center justify-center gap-1.5"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Quote</span>
                              </button>
                            </div>
                          )}

                        {/* Supplier Quotes Comparison Cards */}
                        <div className="space-y-2.5">
                          <h3 className="font-bold text-slate-900">
                            Vendor Quotes ({selectedReq.quotes.length})
                          </h3>
                          {selectedReq.quotes.length === 0 ? (
                            <div className="p-5 bg-white border border-dashed border-slate-300 rounded-2xl text-center text-slate-500">
                              No quotes yet. Tap Send RFQ or Add Quote above.
                            </div>
                          ) : (
                            selectedReq.quotes.map((q) => {
                              const lowestPrice = Math.min(
                                ...selectedReq.quotes.map((item) => item.unitPrice)
                              );
                              const isLowest = q.unitPrice === lowestPrice;
                              const isSelected = selectedReq.selectedSupplierId === q.supplierId;
                              const totalWithTax = Math.round(
                                q.unitPrice * selectedReq.quantity * (1 + q.taxPercent / 100)
                              );
                              return (
                                <div
                                  key={q.supplierId}
                                  className={`p-3.5 rounded-2xl border space-y-2 ${
                                    isSelected
                                      ? 'bg-brand-soft border-brand'
                                      : 'bg-white border-slate-200'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="font-bold text-slate-900">{q.supplierName}</p>
                                      <p className="text-[11px] text-slate-500">
                                        {q.availability} · {q.deliveryTime} · {q.warranty}
                                      </p>
                                    </div>
                                    {isLowest && (
                                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-semibold">
                                        Lowest
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                    <div>
                                      <span className="text-[10px] text-slate-500 block">
                                        {formatINR(q.unitPrice)}/{selectedReq.unit} + {q.taxPercent}%
                                        GST
                                      </span>
                                      <span className="text-sm font-mono font-bold text-slate-900">
                                        Total {formatINR(totalWithTax)}
                                      </span>
                                    </div>
                                    {isSelected ? (
                                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                        <Check className="w-4 h-4" />
                                        PO Issued
                                      </span>
                                    ) : selectedReq.status === 'Price Comparison' ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          createPurchaseOrder(selectedReq.id, q.supplierId)
                                        }
                                        className="px-3.5 py-2 bg-brand text-white rounded-xl font-semibold"
                                      >
                                        Generate PO
                                      </button>
                                    ) : null}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {selectedReq.poNumber && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const po = state.purchaseOrders.find(
                                  (p) => p.poNumber === selectedReq.poNumber
                                );
                                if (po) setPreviewPo(po);
                              }}
                              className="min-h-[44px] bg-white border border-slate-200 text-slate-800 rounded-xl font-semibold"
                            >
                              View PO ({selectedReq.poNumber})
                            </button>
                            {selectedReq.status === 'Ordered' && (
                              <button
                                type="button"
                                onClick={() => markPurchaseDelivered(selectedReq.id)}
                                className="min-h-[44px] bg-emerald-700 text-white rounded-xl font-semibold"
                              >
                                Confirm GRN
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: PURCHASE ORDERS & GRN */}
                  {tab === 'pos' && (
                    <div className="p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-bold text-slate-900">
                            Purchase Orders & GRN ({filteredPos.length})
                          </h2>
                          <p className="text-slate-500">
                            Total PO Spend:{' '}
                            <span className="font-mono font-bold text-slate-900">
                              {formatINR(totalPoSpend)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {(['All', 'Open', 'Delivered'] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setPoFilter(f)}
                            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap ${
                              poFilter === f
                                ? 'bg-slate-900 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        {filteredPos.map((po) => (
                          <div
                            key={po.poNumber}
                            className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-slate-900">
                                {po.poNumber}
                              </span>
                              <StatusText status={po.status} />
                            </div>
                            <p className="text-sm font-bold text-slate-900">{po.productName}</p>
                            <p className="text-slate-600">
                              {po.supplierName} ·{' '}
                              <span className="font-mono">{po.supplierGstin}</span>
                            </p>
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                              <div>
                                <span className="text-slate-500">
                                  {po.quantity} {po.unit} · {po.poDate}
                                </span>
                                <p className="text-sm font-mono font-bold text-slate-900">
                                  {formatINR(po.totalAmount)}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPreviewPo(po)}
                                  className="px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-700"
                                >
                                  PO Doc
                                </button>
                                {po.status !== 'Delivered' && (
                                  <button
                                    type="button"
                                    onClick={() => markPurchaseDelivered(po.requestId)}
                                    className="px-3 py-2 bg-emerald-700 text-white rounded-xl font-semibold"
                                  >
                                    Confirm GRN
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: PRODUCT CATALOGUE & STOCK */}
                  {tab === 'catalogue' && (
                    <div className="p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">
                          Product Catalogue ({filteredProducts.length})
                        </h2>
                        <button
                          type="button"
                          onClick={() => setShowAddProductSheet(true)}
                          className="px-3 py-2 bg-brand text-white rounded-xl font-semibold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add SKU</span>
                        </button>
                      </div>

                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          value={searchSku}
                          onChange={(e) => setSearchSku(e.target.value)}
                          placeholder="Search product, brand, SKU..."
                          className="w-full min-h-[42px] pl-9 pr-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {STOCK_CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCatFilter(cat)}
                            className={`px-2.5 py-1.5 rounded-xl font-semibold whitespace-nowrap ${
                              catFilter === cat
                                ? 'bg-slate-900 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            {cat === 'All' ? 'All Categories' : cat}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-3">
                        {filteredProducts.map((p) => {
                          const isLow = p.stockQty <= p.reorderLevel;
                          return (
                            <div
                              key={p.id}
                              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                            >
                              <div className="h-36 bg-slate-100 border-b border-slate-200 overflow-hidden">
                                <ImageWithFallback
                                  src={p.imageUrl}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-3.5 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-semibold text-slate-600">
                                    {p.id} · HSN {p.hsnCode}
                                  </span>
                                  <span
                                    className={`font-semibold ${
                                      isLow ? 'text-red-700' : 'text-emerald-700'
                                    }`}
                                  >
                                    {isLow ? `Low (${p.stockQty})` : `Stock: ${p.stockQty}`}{' '}
                                    {p.unit}
                                  </span>
                                </div>
                                <p className="text-sm font-bold text-slate-900">{p.name}</p>
                                <p className="text-slate-500">
                                  {p.brand} · {p.category}
                                </p>
                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                  <span className="font-mono font-bold text-slate-900">
                                    {formatINR(p.standardPrice)} / {p.unit}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => adjustProductStock(p.id, -1)}
                                      className="w-8 h-8 border border-slate-200 rounded-lg font-mono font-bold"
                                    >
                                      -
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => adjustProductStock(p.id, 1)}
                                      className="w-8 h-8 border border-slate-200 rounded-lg font-mono font-bold"
                                    >
                                      +
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openRequestForProduct(p)}
                                      className="px-3 py-1.5 bg-brand text-white rounded-xl font-semibold"
                                    >
                                      Request PO
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: SUPPLIERS, OUTSIDE MARKET BILLS & PAYABLES */}
                  {tab === 'suppliers' && (
                    <div className="p-4 space-y-3 text-xs">
                      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/80 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setVendorSubView('vendors')}
                          className={`py-2 rounded-lg font-semibold ${
                            vendorSubView === 'vendors'
                              ? 'bg-white text-slate-900'
                              : 'text-slate-600'
                          }`}
                        >
                          Suppliers ({approvedSuppliers.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setVendorSubView('local_bills')}
                          className={`py-2 rounded-lg font-semibold ${
                            vendorSubView === 'local_bills'
                              ? 'bg-white text-slate-900'
                              : 'text-slate-600'
                          }`}
                        >
                          Outside ({state.localPurchases.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setVendorSubView('payables')}
                          className={`py-2 rounded-lg font-semibold ${
                            vendorSubView === 'payables'
                              ? 'bg-white text-slate-900'
                              : 'text-slate-600'
                          }`}
                        >
                          Payables ({state.supplierBills.length})
                        </button>
                      </div>

                      {vendorSubView === 'vendors' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-900">
                              Approved Suppliers
                            </h2>
                            <button
                              type="button"
                              onClick={() => setShowAddSupplierSheet(true)}
                              className="px-3 py-1.5 bg-brand text-white rounded-xl font-semibold inline-flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Vendor</span>
                            </button>
                          </div>
                          {state.suppliers.map((sup) => (
                            <div
                              key={sup.id}
                              className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-slate-500 flex items-center gap-1.5">
                                  {sup.id} ·{' '}
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  {sup.rating.toFixed(1)}
                                </span>
                                <StatusText status={sup.approved ? 'Approved' : 'Suspended'} />
                              </div>
                              <p className="text-sm font-bold text-slate-900">{sup.name}</p>
                              <p className="text-slate-600">
                                {sup.city} · {sup.paymentTerms} · {sup.leadTimeDays}d lead
                              </p>
                              <p className="font-mono text-[11px] text-slate-500">
                                GSTIN: {sup.gstin}
                              </p>
                              <div className="flex justify-end pt-1">
                                <button
                                  type="button"
                                  onClick={() => toggleSupplierApproval(sup.id)}
                                  className={`px-3 py-1.5 rounded-xl font-semibold border ${
                                    sup.approved
                                      ? 'border-slate-200 text-slate-700'
                                      : 'bg-emerald-700 text-white border-emerald-700'
                                  }`}
                                >
                                  {sup.approved ? 'Suspend' : 'Approve Vendor'}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {vendorSubView === 'local_bills' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <h2 className="text-sm font-bold text-slate-900">
                                Outside Market Bills ({state.localPurchases.length})
                              </h2>
                              <p className="text-[11px] text-slate-500">
                                Capture shop bills directly when buying outside
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowLocalBillSheet(true)}
                              className="px-3 py-2 bg-brand text-white rounded-xl font-semibold inline-flex items-center gap-1 shrink-0"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Log Bill</span>
                            </button>
                          </div>
                          {state.localPurchases.map((lp) => (
                            <div
                              key={lp.id}
                              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                            >
                              <div className="h-40 bg-slate-100 border-b border-slate-200 overflow-hidden">
                                <ImageWithFallback
                                  src={lp.billPhotoUrl}
                                  alt={lp.shopName || lp.id}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-3.5 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-bold text-slate-900">
                                    {lp.id}
                                  </span>
                                  <StatusText status={lp.status} />
                                </div>
                                <p className="font-bold text-slate-900">
                                  {lp.shopName || 'Local Hardware Shop'}
                                </p>
                                <p className="text-slate-600">
                                  {lp.employeeName} ·{' '}
                                  <span className="font-mono font-bold text-slate-900">
                                    {lp.amount ? formatINR(lp.amount) : 'Pending Amount'}
                                  </span>
                                  {lp.billNumber ? ` · #${lp.billNumber}` : ''}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {lp.paidPersonally ? 'Paid Personally (Reimburse)' : 'Company Petty Cash'}
                                  {lp.projectName ? ` · ${lp.projectName}` : ''}
                                </p>
                                {(lp.productDetails || lp.remarks) && (
                                  <p className="text-slate-600 pt-1 border-t border-slate-100">
                                    {lp.productDetails || lp.remarks}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {vendorSubView === 'payables' && (
                        <div className="space-y-2.5">
                          <h2 className="text-sm font-bold text-slate-900">
                            Supplier PO Payables ({state.supplierBills.length})
                          </h2>
                          {state.supplierBills.map((sb) => (
                            <div
                              key={sb.id}
                              className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-slate-900">
                                  {sb.poNumber}
                                </span>
                                <StatusText status={sb.status} />
                              </div>
                              <p className="font-bold text-slate-900">{sb.supplierName}</p>
                              <p className="text-slate-600">{sb.productSummary}</p>
                              <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono">
                                <span className="text-slate-500">{sb.supplierBillNumber}</span>
                                <span className="font-bold text-slate-900">
                                  {formatINR(sb.totalAmount)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Navigation Bar */}
                <nav className="absolute bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center">
                  {[
                    { id: 'home' as PurMobileTab, label: 'Home', icon: LayoutDashboard },
                    { id: 'requests' as PurMobileTab, label: 'RFQs', icon: ClipboardCheck },
                    { id: 'pos' as PurMobileTab, label: 'POs', icon: FileSpreadsheet },
                    { id: 'catalogue' as PurMobileTab, label: 'Stock', icon: Package },
                    { id: 'suppliers' as PurMobileTab, label: 'Vendors', icon: Truck },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setTab(item.id);
                          setSelectedReqId(null);
                        }}
                        className={`min-h-[48px] flex flex-col items-center justify-center ${
                          active ? 'text-brand' : 'text-slate-500'
                        }`}
                      >
                        <Icon className="w-[19px] h-[19px]" />
                        <span className="text-[10px] font-medium tracking-tight mt-1">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </nav>

                {/* SHEET: LOG OUTSIDE MARKET PURCHASE BILL */}
                {showLocalBillSheet && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 flex items-end">
                    <form
                      onSubmit={handleOutsidePurchaseSubmit}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-3 text-xs max-h-[88%] overflow-y-auto"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <Camera className="w-4 h-4 text-brand" />
                          <span>Log Outside Market Purchase</span>
                        </h3>
                        <button type="button" onClick={() => setShowLocalBillSheet(false)}>
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>

                      <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
                        <div className="h-32 overflow-hidden">
                          <ImageWithFallback
                            src={billPhotoPreview}
                            alt="Outside shop receipt preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <label className="flex items-center justify-center gap-1.5 py-2.5 bg-white border-t border-slate-200 text-brand font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Capture / Upload Shop Bill Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleBillFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <input
                        required
                        value={billShopName}
                        onChange={(e) => setBillShopName(e.target.value)}
                        placeholder="Hardware / Electrical Shop Name"
                        className="w-full min-h-[42px] px-3 border border-slate-200 rounded-xl"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={billNumber}
                          onChange={(e) => setBillNumber(e.target.value)}
                          placeholder="Bill / Memo No."
                          className="min-h-[42px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                        <input
                          required
                          type="number"
                          min={1}
                          value={billAmount}
                          onChange={(e) => setBillAmount(e.target.value)}
                          placeholder="Amount (₹)"
                          className="min-h-[42px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                      </div>

                      <select
                        value={billJobId}
                        onChange={(e) => setBillJobId(e.target.value)}
                        className="w-full min-h-[42px] px-3 border border-slate-200 rounded-xl bg-white"
                      >
                        <option value="">Central Store / General Market Purchase</option>
                        {state.bookings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.id} · {b.customerName}
                          </option>
                        ))}
                      </select>

                      <textarea
                        rows={2}
                        value={billRemarks}
                        onChange={(e) => setBillRemarks(e.target.value)}
                        placeholder="Items bought (e.g. 30m 4sqmm copper cable, glands, lugs)..."
                        className="w-full p-3 border border-slate-200 rounded-xl"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaidPersonally(false)}
                          className={`min-h-[40px] rounded-xl border font-semibold ${
                            !paidPersonally
                              ? 'bg-brand-soft border-brand text-brand'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          Company Cash / UPI
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaidPersonally(true)}
                          className={`min-h-[40px] rounded-xl border font-semibold ${
                            paidPersonally
                              ? 'bg-brand-soft border-brand text-brand'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          Paid Personally
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="w-full min-h-[46px] bg-brand text-white rounded-xl font-semibold text-sm"
                      >
                        Submit Outside Bill to Accounts & Web
                      </button>
                    </form>
                  </div>
                )}

                {/* SHEET: RAISE PURCHASE REQUEST */}
                {showRequestSheet && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 flex items-end">
                    <form
                      onSubmit={handleRaiseRequest}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-3 text-xs max-h-[85%] overflow-y-auto"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">Raise Purchase Request</h3>
                        <button type="button" onClick={() => setShowRequestSheet(false)}>
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>
                      <select
                        value={reqProductId}
                        onChange={(e) => setReqProductId(e.target.value)}
                        className="w-full min-h-[44px] px-3 border border-slate-200 rounded-xl bg-white"
                      >
                        {state.products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.stockQty} {p.unit})
                          </option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={1}
                          value={reqQty}
                          onChange={(e) => setReqQty(Number(e.target.value))}
                          className="min-h-[42px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                        <select
                          value={reqUrgency}
                          onChange={(e) =>
                            setReqUrgency(e.target.value as ProductRequest['urgency'])
                          }
                          className="min-h-[42px] px-3 border border-slate-200 rounded-xl bg-white"
                        >
                          <option value="Normal">Normal</option>
                          <option value="Urgent">Urgent</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>
                      <select
                        value={reqJobId}
                        onChange={(e) => setReqJobId(e.target.value)}
                        className="w-full min-h-[42px] px-3 border border-slate-200 rounded-xl bg-white"
                      >
                        <option value="">Central Store Stock</option>
                        {state.bookings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.id} · {b.customerName}
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        value={reqReason}
                        onChange={(e) => setReqReason(e.target.value)}
                        placeholder="Reason / Note"
                        className="w-full min-h-[42px] px-3 border border-slate-200 rounded-xl"
                      />
                      <label className="flex items-center gap-2 text-slate-700">
                        <input
                          type="checkbox"
                          checked={reqAutoApprove}
                          onChange={(e) => setReqAutoApprove(e.target.checked)}
                        />
                        <span>Auto-dispatch RFQ to Approved Suppliers</span>
                      </label>
                      <button
                        type="submit"
                        className="w-full min-h-[46px] bg-brand text-white rounded-xl font-semibold text-sm"
                      >
                        Submit Purchase Request
                      </button>
                    </form>
                  </div>
                )}

                {/* SHEET: SEND RFQ */}
                {rfqTargetReq && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 flex items-end">
                    <form
                      onSubmit={handleSendRfq}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-3 text-xs max-h-[85%] overflow-y-auto"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">
                          Send RFQ · {rfqTargetReq.id}
                        </h3>
                        <button type="button" onClick={() => setRfqTargetReq(null)}>
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>
                      <div className="space-y-2 max-h-56 overflow-y-auto">
                        {approvedSuppliers.map((sup) => {
                          const checked = rfqSupplierIds.includes(sup.id);
                          return (
                            <label
                              key={sup.id}
                              className="flex items-start gap-2.5 p-3 border border-slate-200 rounded-xl"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setRfqSupplierIds((prev) =>
                                    checked
                                      ? prev.filter((id) => id !== sup.id)
                                      : [...prev, sup.id]
                                  )
                                }
                              />
                              <div>
                                <p className="font-semibold text-slate-900">{sup.name}</p>
                                <p className="text-slate-500">
                                  {sup.city} · {sup.paymentTerms}
                                </p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                      <button
                        type="submit"
                        className="w-full min-h-[46px] bg-brand text-white rounded-xl font-semibold"
                      >
                        Dispatch RFQ ({rfqSupplierIds.length})
                      </button>
                    </form>
                  </div>
                )}

                {/* SHEET: ADD QUOTE */}
                {quoteModalReq && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 flex items-end">
                    <form
                      onSubmit={handleSaveQuote}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-3 text-xs"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">
                          Save Supplier Quote · {quoteModalReq.id}
                        </h3>
                        <button type="button" onClick={() => setQuoteModalReq(null)}>
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>
                      <select
                        value={qSupplierId}
                        onChange={(e) => setQSupplierId(e.target.value)}
                        className="w-full min-h-[44px] px-3 border border-slate-200 rounded-xl bg-white"
                      >
                        {approvedSuppliers.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={1}
                          value={qUnitPrice}
                          onChange={(e) => setQUnitPrice(Number(e.target.value))}
                          placeholder="Unit Price"
                          className="min-h-[42px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                        <select
                          value={qTaxPercent}
                          onChange={(e) => setQTaxPercent(Number(e.target.value))}
                          className="min-h-[42px] px-3 border border-slate-200 rounded-xl bg-white font-mono"
                        >
                          <option value={18}>18% GST</option>
                          <option value={12}>12% GST</option>
                          <option value={28}>28% GST</option>
                        </select>
                      </div>
                      <input
                        value={qDeliveryTime}
                        onChange={(e) => setQDeliveryTime(e.target.value)}
                        placeholder="Delivery Time"
                        className="w-full min-h-[42px] px-3 border border-slate-200 rounded-xl"
                      />
                      <button
                        type="submit"
                        className="w-full min-h-[46px] bg-brand text-white rounded-xl font-semibold"
                      >
                        Save Quote
                      </button>
                    </form>
                  </div>
                )}

                {/* SHEET: ADD PRODUCT SKU */}
                {showAddProductSheet && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 flex items-end">
                    <form
                      onSubmit={handleAddProduct}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-2.5 text-xs max-h-[88%] overflow-y-auto"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">Add Product SKU</h3>
                        <button type="button" onClick={() => setShowAddProductSheet(false)}>
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>
                      <input
                        required
                        value={prodForm.name}
                        onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                        placeholder="Product Name"
                        className="w-full min-h-[40px] px-3 border border-slate-200 rounded-xl"
                      />
                      <select
                        value={prodForm.category}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            category: e.target.value as ProductItem['category'],
                          })
                        }
                        className="w-full min-h-[40px] px-3 border border-slate-200 rounded-xl bg-white"
                      >
                        <option value="Electrical Materials">Electrical Materials</option>
                        <option value="Wires and Cables">Wires and Cables</option>
                        <option value="Lift Components">Lift Components</option>
                        <option value="Inverter Equipment">Inverter Equipment</option>
                        <option value="Batteries">Batteries</option>
                        <option value="Plumbing Materials">Plumbing Materials</option>
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          required
                          value={prodForm.brand}
                          onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                          placeholder="Brand"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl"
                        />
                        <input
                          required
                          value={prodForm.modelNumber}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, modelNumber: e.target.value })
                          }
                          placeholder="Model No"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={prodForm.standardPrice}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, standardPrice: Number(e.target.value) })
                          }
                          placeholder="Rate ₹"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                        <input
                          type="number"
                          value={prodForm.stockQty}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, stockQty: Number(e.target.value) })
                          }
                          placeholder="Stock Qty"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                      </div>
                      <input
                        required
                        value={prodForm.specifications}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, specifications: e.target.value })
                        }
                        placeholder="Specifications"
                        className="w-full min-h-[40px] px-3 border border-slate-200 rounded-xl"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setProdForm((prev) => ({
                                ...prev,
                                imageUrl: reader.result as string,
                              }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="w-full text-[11px] text-slate-600"
                      />
                      <button
                        type="submit"
                        className="w-full min-h-[44px] bg-brand text-white rounded-xl font-semibold"
                      >
                        Save Product SKU
                      </button>
                    </form>
                  </div>
                )}

                {/* SHEET: ADD SUPPLIER */}
                {showAddSupplierSheet && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 flex items-end">
                    <form
                      onSubmit={handleAddSupplier}
                      className="w-full bg-white rounded-t-3xl p-5 space-y-2.5 text-xs"
                    >
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">Register Supplier</h3>
                        <button type="button" onClick={() => setShowAddSupplierSheet(false)}>
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>
                      <input
                        required
                        value={supForm.name}
                        onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
                        placeholder="Supplier Company Name"
                        className="w-full min-h-[40px] px-3 border border-slate-200 rounded-xl"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          required
                          value={supForm.gstin}
                          onChange={(e) => setSupForm({ ...supForm, gstin: e.target.value })}
                          placeholder="GSTIN"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                        <input
                          required
                          value={supForm.contactNumber}
                          onChange={(e) =>
                            setSupForm({ ...supForm, contactNumber: e.target.value })
                          }
                          placeholder="Phone"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={supForm.city}
                          onChange={(e) => setSupForm({ ...supForm, city: e.target.value })}
                          placeholder="City"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl"
                        />
                        <input
                          value={supForm.paymentTerms}
                          onChange={(e) =>
                            setSupForm({ ...supForm, paymentTerms: e.target.value })
                          }
                          placeholder="Payment Terms"
                          className="min-h-[40px] px-3 border border-slate-200 rounded-xl"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full min-h-[44px] bg-brand text-white rounded-xl font-semibold"
                      >
                        Approve & Save Supplier
                      </button>
                    </form>
                  </div>
                )}

                {/* SHEET: PO DOCUMENT PREVIEW */}
                {previewPo && (
                  <div className="absolute inset-0 z-40 bg-slate-900/50 flex items-end">
                    <div className="w-full bg-white rounded-t-3xl p-5 space-y-3 text-xs max-h-[85%] overflow-y-auto">
                      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                      <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                        <div>
                          <p className="text-[11px] font-bold text-brand">FORMAL PURCHASE ORDER</p>
                          <h3 className="text-base font-mono font-bold text-slate-900">
                            {previewPo.poNumber}
                          </h3>
                          <p className="text-slate-500">
                            {COMPANY_INFO.shortName} · GSTIN {COMPANY_INFO.gstin}
                          </p>
                        </div>
                        <button type="button" onClick={() => setPreviewPo(null)}>
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <p className="font-bold text-slate-900">{previewPo.supplierName}</p>
                        <p className="font-mono text-slate-600">GSTIN: {previewPo.supplierGstin}</p>
                        <p className="text-slate-600">Deliver: {previewPo.deliveryAddress}</p>
                      </div>
                      <div className="p-3 border border-slate-200 rounded-xl space-y-1">
                        <p className="font-bold text-slate-900">{previewPo.productName}</p>
                        <p className="text-slate-600">
                          {previewPo.quantity} {previewPo.unit} × {formatINR(previewPo.unitPrice)} +{' '}
                          {previewPo.taxPercent}% GST
                        </p>
                        <p className="text-base font-mono font-bold text-slate-900 pt-1">
                          Total: {formatINR(previewPo.totalAmount)}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="min-h-[42px] bg-slate-100 text-slate-800 rounded-xl font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <Printer className="w-4 h-4" />
                          <span>Print</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewPo(null)}
                          className="min-h-[42px] bg-brand text-white rounded-xl font-semibold"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </AndroidPhoneFrame>
        </div>

        {/* Right: Live Office Web <-> Purchase Mobile Sync Inspector */}
        <div className="hidden lg:block lg:col-span-7 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Purchase Mobile App ↔ Office Web App Live Sync
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Purchase officers sign in with Super Admin-issued credentials. Every RFQ, quote,
                  PO, GRN, SKU update, and outside market bill syncs live to Office Web App.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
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
                  onClick={() => setPlatformView('web_admin')}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Open Office Web App</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/60">
                <span className="text-slate-500">Mobile Session</span>
                <p className="font-semibold text-slate-900 mt-1 truncate">
                  {activeOfficer ? activeOfficer.name : 'Signed Out'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {activeOfficer ? activeOfficer.roleLabel : 'Purchase login required'}
                </p>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/60">
                <span className="text-slate-500">Open RFQs</span>
                <p className="text-lg font-mono font-bold text-brand mt-1 tabular-nums">
                  {openRfqs.length}
                </p>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/60">
                <span className="text-slate-500">Open POs</span>
                <p className="text-lg font-mono font-bold text-slate-900 mt-1 tabular-nums">
                  {openPos.length}
                </p>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/60">
                <span className="text-slate-500">Outside Bills</span>
                <p className="text-lg font-mono font-bold text-amber-700 mt-1 tabular-nums">
                  {state.localPurchases.length}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-brand" />
                <span>Live Purchase Orders & Material Requests</span>
              </h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {state.productRequests.slice(0, 4).map((req) => {
                  const thumb =
                    req.productImageUrl ||
                    state.products.find((p) => p.id === req.productId)?.imageUrl;
                  return (
                    <div
                      key={req.id}
                      className="p-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {thumb && (
                          <ImageWithFallback
                            src={thumb}
                            alt={req.productName}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            <span className="font-mono">{req.id}</span> · {req.productName}
                          </p>
                          <p className="text-slate-500 truncate">
                            {req.quantity} {req.unit} · {req.quotes.length} vendor quotes
                            {req.poNumber ? ` · ${req.poNumber}` : ''}
                          </p>
                        </div>
                      </div>
                      <StatusText status={req.status} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-brand" />
              <span>Recent Procurement Activity Feed</span>
            </h3>
            <div className="space-y-2 text-xs">
              {state.notifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{n.title}</p>
                    <p className="text-slate-600 mt-0.5">{n.message}</p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                    {n.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
