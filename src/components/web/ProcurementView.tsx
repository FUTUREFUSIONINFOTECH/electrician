import React, { useState } from 'react';
import {
  Check,
  FileSpreadsheet,
  PackageCheck,
  Plus,
  Printer,
  Search,
  Send,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { COMPANY_INFO } from '../../data/seedData';
import { ProductItem, ProductRequest, PurchaseOrder } from '../../types/system';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { formatINR, StatusText } from '../shared/StatusText';

export type ProcurementSubTab = 'requests' | 'pos' | 'catalogue' | 'suppliers';

interface ProcurementViewProps {
  forcedSubTab?: ProcurementSubTab;
  hideSubTabs?: boolean;
}

export const ProcurementView: React.FC<ProcurementViewProps> = ({
  forcedSubTab,
  hideSubTabs = false,
}) => {
  const {
    state,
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
  } = useSystem();

  const [internalSubTab, setInternalSubTab] = useState<ProcurementSubTab>('requests');
  const subTab = forcedSubTab ?? internalSubTab;
  const setSubTab = (next: ProcurementSubTab) => {
    setInternalSubTab(next);
  };
  const [selectedReqId, setSelectedReqId] = useState<string>(
    state.productRequests[0]?.id || ''
  );
  const [searchSku, setSearchSku] = useState('');

  // Raise Material Request Modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [reqProductId, setReqProductId] = useState<string>(state.products[0]?.id || '');
  const [reqQty, setReqQty] = useState<number>(5);
  const [reqUrgency, setReqUrgency] = useState<ProductRequest['urgency']>('Urgent');
  const [reqJobId, setReqJobId] = useState<string>(state.bookings[0]?.id || '');
  const [reqDate, setReqDate] = useState<string>('2026-12-16');
  const [reqReason, setReqReason] = useState<string>('Restock / Project site requirement');
  const [reqAutoApprove, setReqAutoApprove] = useState<boolean>(true);

  // Send RFQ Modal
  const [rfqTargetReq, setRfqTargetReq] = useState<ProductRequest | null>(null);
  const [rfqSupplierIds, setRfqSupplierIds] = useState<string[]>([]);

  // Add/Edit Quote Modal
  const [quoteModalReq, setQuoteModalReq] = useState<ProductRequest | null>(null);
  const [qSupplierId, setQSupplierId] = useState<string>(state.suppliers[0]?.id || '');
  const [qUnitPrice, setQUnitPrice] = useState<number>(2300);
  const [qTaxPercent, setQTaxPercent] = useState<number>(18);
  const [qAvailability, setQAvailability] = useState<'In Stock' | '2 Days' | '5 Days'>('In Stock');
  const [qDeliveryTime, setQDeliveryTime] = useState<string>('Same Day (4 hrs)');
  const [qWarranty, setQWarranty] = useState<string>('2 Years OEM');

  // Add Product Modal
  const [showAddProductModal, setShowAddProductModal] = useState(false);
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

  // Add Supplier Modal
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [supForm, setSupForm] = useState({
    name: '',
    contactNumber: '',
    whatsapp: '',
    email: '',
    city: 'Chennai',
    gstin: '',
    category: 'Electrical & Switchgear',
    suppliedCategories: ['Electrical Materials', 'Wires and Cables'],
    paymentTerms: 'Net 15 Days',
    leadTimeDays: 1,
    rating: 4.6,
    approved: true,
  });

  // PO Document Preview Modal
  const [previewPo, setPreviewPo] = useState<PurchaseOrder | null>(null);

  const selectedReq =
    state.productRequests.find((r) => r.id === selectedReqId) || state.productRequests[0];

  const filteredProducts = state.products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchSku.toLowerCase()) ||
      p.category.toLowerCase().includes(searchSku.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchSku.toLowerCase()) ||
      p.id.toLowerCase().includes(searchSku.toLowerCase())
  );

  const approvedSuppliers = state.suppliers.filter((s) => s.approved);

  const openRequestForProduct = (prod: ProductItem) => {
    setReqProductId(prod.id);
    setReqQty(Math.max(1, prod.reorderLevel));
    setReqReason(`Replenish ${prod.name} (Current stock: ${prod.stockQty} ${prod.unit})`);
    setShowRequestModal(true);
  };

  const handleRaiseRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = state.products.find((p) => p.id === reqProductId);
    if (!prod) return;
    submitProductRequest({
      productId: prod.id,
      employeeId: state.employees[0]?.id || 'EMP-101',
      serviceJobId: reqJobId || undefined,
      productName: prod.name,
      category: prod.category,
      brandModel: `${prod.brand} ${prod.modelNumber}`,
      quantity: reqQty,
      unit: prod.unit,
      urgency: reqUrgency,
      requiredDate: reqDate,
      reason: reqReason,
      autoApprove: reqAutoApprove,
    });
    setShowRequestModal(false);
    setSubTab('requests');
  };

  const openRfqModal = (req: ProductRequest) => {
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
      availability: qAvailability,
      deliveryTime: qDeliveryTime,
      warranty: qWarranty,
    });
    setQuoteModalReq(null);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) return;
    addProduct(prodForm);
    setShowAddProductModal(false);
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
      ...supForm,
      whatsapp: supForm.whatsapp || supForm.contactNumber,
    });
    setShowAddSupplierModal(false);
    setSupForm({
      name: '',
      contactNumber: '',
      whatsapp: '',
      email: '',
      city: 'Chennai',
      gstin: '',
      category: 'Electrical & Switchgear',
      suppliedCategories: ['Electrical Materials', 'Wires and Cables'],
      paymentTerms: 'Net 15 Days',
      leadTimeDays: 1,
      rating: 4.6,
      approved: true,
    });
  };

  return (
    <div className="space-y-6">
      {/* Purchase Department End-to-End Flow Explainer */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-slate-900">
            Purchase Department — Procurement, RFQ Comparison & PO Workflow
          </h2>
          <p className="text-xs text-slate-600">
            1. Technician / Admin selects SKU from Catalogue → 2. Admin approves → 3. Purchase
            dispatches RFQs to Approved Suppliers → 4. Best quote selected & Formal PO issued → 5.
            Delivery (GRN) updates Stock & sends Bill to Accounts.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRequestModal(true)}
            className="px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Raise Purchase Request</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      {!hideSubTabs && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setSubTab('requests')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'requests'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Requests & RFQ Matrix ({state.productRequests.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('pos')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'pos'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Purchase Orders ({state.purchaseOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('catalogue')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'catalogue'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Product Catalogue ({state.products.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('suppliers')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'suppliers'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Approved Suppliers ({approvedSuppliers.length}/{state.suppliers.length})
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: MATERIAL REQUESTS & 3-SUPPLIER RFQ MATRIX */}
      {subTab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {state.productRequests.map((req) => {
              const active = req.id === selectedReq?.id;
              const matchedProduct = state.products.find(
                (p) => p.id === req.productId || p.name === req.productName
              );
              const thumbUrl = req.productImageUrl || matchedProduct?.imageUrl;
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedReqId(req.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors flex gap-3 ${
                    active
                      ? 'bg-white border-brand ring-1 ring-slate-900/10'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {thumbUrl && (
                    <ImageWithFallback
                      src={thumbUrl}
                      alt={req.productName}
                      className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-900">{req.id}</span>
                      <StatusText status={req.status} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1 truncate">
                      {req.productName}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Qty:{' '}
                      <span className="font-mono font-medium">
                        {req.quantity} {req.unit}
                      </span>{' '}
                      · By {req.employeeName}
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                      <span className="truncate pr-2">{req.projectName || req.customerName}</span>
                      <span className="font-medium text-amber-700 shrink-0">{req.urgency}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedReq && (
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex gap-3.5">
                  {(selectedReq.productImageUrl ||
                    state.products.find((p) => p.id === selectedReq.productId)?.imageUrl) && (
                    <ImageWithFallback
                      src={
                        selectedReq.productImageUrl ||
                        state.products.find((p) => p.id === selectedReq.productId)?.imageUrl ||
                        ''
                      }
                      alt={selectedReq.productName}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                      <span className="font-mono font-semibold text-slate-900">
                        {selectedReq.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedReq.category}</span>
                      {selectedReq.poNumber && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-brand font-semibold">
                            PO: {selectedReq.poNumber}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {selectedReq.productName}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Required:{' '}
                      <strong>
                        {selectedReq.quantity} {selectedReq.unit}
                      </strong>{' '}
                      by <span className="font-mono">{selectedReq.requiredDate}</span> · Site:{' '}
                      {selectedReq.siteName || selectedReq.customerName}
                    </p>
                  </div>
                </div>
                <StatusText status={selectedReq.status} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div>
                  <span className="font-semibold text-slate-900">Request Purpose: </span>
                  <span className="text-slate-700">{selectedReq.reason}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Delivery Location: </span>
                  <span className="text-slate-700">
                    {selectedReq.deliveryLocation || 'Vadapalani Central Store, Chennai'}
                  </span>
                </div>
              </div>

              {/* Matching Approved Suppliers for this Product Category */}
              <div className="text-xs space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-semibold text-slate-900">
                    Eligible Approved Suppliers for "{selectedReq.category}"
                  </span>
                  {selectedReq.status !== 'Ordered' &&
                    selectedReq.status !== 'Delivered' &&
                    selectedReq.status !== 'Rejected' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openRfqModal(selectedReq)}
                          className="px-3 py-1.5 text-xs font-medium text-brand bg-brand-soft border border-brand-soft rounded-lg inline-flex items-center gap-1.5"
                        >
                          <Send className="w-3 h-3" />
                          <span>Send RFQ to Suppliers</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuoteModalReq(selectedReq)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Enter Quote</span>
                        </button>
                      </div>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {approvedSuppliers
                    .filter((s) => s.suppliedCategories.includes(selectedReq.category))
                    .map((s) => {
                      const quoted = selectedReq.quotes.some((q) => q.supplierId === s.id);
                      return (
                        <span
                          key={s.id}
                          className="px-2.5 py-1 text-[11px] bg-slate-100 border border-slate-200 rounded-md text-slate-700"
                        >
                          {s.name} · {s.city} {quoted ? '(Quoted)' : '(Ready)'}
                        </span>
                      );
                    })}
                </div>
              </div>

              {selectedReq.status === 'Pending Admin Review' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-amber-200 bg-amber-50/50 rounded-lg">
                  <div className="text-xs">
                    <p className="font-semibold text-slate-900">Admin Review Gate</p>
                    <p className="text-slate-600 mt-0.5">
                      Approve this material request to auto-dispatch RFQs to matching approved
                      suppliers.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => approveProductRequestToPurchase(selectedReq.id)}
                      className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg whitespace-nowrap"
                    >
                      Approve & Dispatch RFQ
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectProductRequest(selectedReq.id, 'Stock sufficient')}
                      className="px-3 py-2 text-xs font-medium text-red-700 bg-white border border-slate-200 rounded-lg"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Supplier Price & Delivery Comparison ({selectedReq.quotes.length} Quotes)
                  </h4>
                  <div className="flex items-center gap-2">
                    {selectedReq.poNumber && (
                      <button
                        type="button"
                        onClick={() => {
                          const po = state.purchaseOrders.find(
                            (p) => p.poNumber === selectedReq.poNumber
                          );
                          if (po) setPreviewPo(po);
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>View PO</span>
                      </button>
                    )}
                    {selectedReq.status === 'Ordered' && (
                      <button
                        type="button"
                        onClick={() => markPurchaseDelivered(selectedReq.id)}
                        className="px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg inline-flex items-center gap-1.5"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Confirm Delivery (GRN)</span>
                      </button>
                    )}
                  </div>
                </div>

                {selectedReq.quotes.length === 0 ? (
                  <div className="p-6 border border-dashed border-slate-300 rounded-lg text-center text-xs text-slate-500">
                    No supplier quotes collected yet. Approve the request or click &quot;Send RFQ to
                    Suppliers&quot; above to gather 3-vendor pricing.
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-lg overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2.5 px-4 font-medium">Supplier</th>
                          <th className="py-2.5 px-4 font-medium text-right">Unit Rate</th>
                          <th className="py-2.5 px-4 font-medium text-right">Total (incl. GST)</th>
                          <th className="py-2.5 px-4 font-medium">Delivery & Warranty</th>
                          <th className="py-2.5 px-4 font-medium text-right">PO Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedReq.quotes.map((q) => {
                          const lowestPrice = Math.min(
                            ...selectedReq.quotes.map((item) => item.unitPrice)
                          );
                          const isLowest = q.unitPrice === lowestPrice;
                          const isSelected = selectedReq.selectedSupplierId === q.supplierId;
                          const totalWithTax = Math.round(
                            q.unitPrice * selectedReq.quantity * (1 + q.taxPercent / 100)
                          );
                          return (
                            <tr
                              key={q.supplierId}
                              className={isSelected ? 'bg-brand-soft' : 'hover:bg-slate-50/80'}
                            >
                              <td className="py-3 px-4">
                                <p className="font-semibold text-slate-900">{q.supplierName}</p>
                                <p className="text-slate-500">
                                  {q.availability} ·{' '}
                                  <span className={isLowest ? 'text-emerald-700 font-semibold' : ''}>
                                    {isLowest ? 'Lowest Price' : 'Standard Quote'}
                                  </span>
                                </p>
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                                {formatINR(q.unitPrice)}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                                {formatINR(totalWithTax)}
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                <p>{q.deliveryTime}</p>
                                <p className="text-slate-500">{q.warranty}</p>
                              </td>
                              <td className="py-3 px-4 text-right">
                                {isSelected ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                    <Check className="w-3.5 h-3.5" />
                                    PO Issued
                                  </span>
                                ) : selectedReq.status === 'Price Comparison' ? (
                                  <button
                                    type="button"
                                    onClick={() => createPurchaseOrder(selectedReq.id, q.supplierId)}
                                    className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg whitespace-nowrap"
                                  >
                                    Generate PO
                                  </button>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FORMAL PURCHASE ORDERS (POs) */}
      {subTab === 'pos' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Issued Purchase Orders ({state.purchaseOrders.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Every PO links to an Approved Supplier and automatically creates a payable entry in
                Accounts Department.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">PO Number</th>
                  <th className="py-2.5 px-4 font-medium">Approved Supplier & GSTIN</th>
                  <th className="py-2.5 px-4 font-medium">Ordered Material & Qty</th>
                  <th className="py-2.5 px-4 font-medium text-right">Total (incl. GST)</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.purchaseOrders.map((po) => (
                  <tr key={po.poNumber} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      <p>{po.poNumber}</p>
                      <p className="text-[11px] font-normal text-slate-500">{po.poDate}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{po.supplierName}</p>
                      <p className="font-mono text-slate-500 text-[11px]">
                        GSTIN: {po.supplierGstin}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">{po.productName}</p>
                      <p className="text-slate-500">
                        {po.quantity} {po.unit} @ {formatINR(po.unitPrice)} + {po.taxPercent}% GST
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatINR(po.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={po.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => setPreviewPo(po)}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-md"
                      >
                        Print PO
                      </button>
                      {po.status !== 'Delivered' && (
                        <button
                          type="button"
                          onClick={() => markPurchaseDelivered(po.requestId)}
                          className="px-2.5 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md"
                        >
                          Confirm GRN
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PRODUCT CATALOGUE WITH REAL STUDIO IMAGES, STOCK & SUPPLIER MAPPING */}
      {subTab === 'catalogue' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchSku}
                onChange={(e) => setSearchSku(e.target.value)}
                placeholder="Search SKU, product, brand, category..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-brand"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5" />
                {filteredProducts.length} Active SKUs
              </span>
              <button
                type="button"
                onClick={() => setShowAddProductModal(true)}
                className="px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product SKU</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProducts.map((p) => {
              const prefSupplier = state.suppliers.find((s) => s.id === p.preferredSupplierId);
              const isLowStock = p.stockQty <= p.reorderLevel;
              return (
                <div
                  key={p.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="h-44 bg-slate-100 border-b border-slate-200 relative overflow-hidden">
                    <ImageWithFallback
                      src={p.imageUrl || ''}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3 text-xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">
                          {p.id} · HSN {p.hsnCode}
                        </span>
                        <span className={isLowStock ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                          {isLowStock ? `Low Stock (${p.stockQty})` : `In Stock (${p.stockQty})`}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                      <p className="text-slate-600">{p.specifications}</p>
                      <p className="text-slate-500">
                        {p.brand} · {p.modelNumber} · {p.category}
                      </p>
                      {prefSupplier && (
                        <p className="text-slate-600 pt-1">
                          Approved Vendor: <strong>{prefSupplier.name}</strong>
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] text-slate-500">Std. Rate</span>
                        <p className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                          {formatINR(p.standardPrice)} / {p.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustProductStock(p.id, -1)}
                          className="w-7 h-7 border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 font-mono"
                          title="Issue 1 from store"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustProductStock(p.id, 1)}
                          className="w-7 h-7 border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 font-mono"
                          title="Add 1 to store"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => openRequestForProduct(p)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg whitespace-nowrap"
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

      {/* TAB 4: APPROVED SUPPLIERS DIRECTORY & REQUEST LOGIC */}
      {subTab === 'suppliers' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs">
                <h3 className="text-sm font-semibold text-slate-900">
                  Approved Vendor & Supplier Panel ({approvedSuppliers.length} Approved)
                </h3>
                <p className="text-slate-500 mt-0.5">
                  Full Supplier Request Logic: how technician/store requests route to matching
                  Approved Suppliers, collect quotes, and turn into POs & Accounts payables.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSupplierModal(true)}
                className="px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Approved Supplier</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs pt-2 border-t border-slate-100">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="font-semibold text-slate-900">01. Product Selected</p>
                <p className="text-slate-600 mt-1">
                  Employee App or Purchase picks a Catalogue SKU (category & preferred vendor
                  tagged).
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="font-semibold text-slate-900">02. Admin Approval Gate</p>
                <p className="text-slate-600 mt-1">
                  Admin reviews urgency & stock in Admin Control before unlocking Purchase RFQ.
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="font-semibold text-slate-900">03. Category Match & RFQ</p>
                <p className="text-slate-600 mt-1">
                  Only <strong>Approved</strong> suppliers carrying that product category receive
                  the RFQ automatically.
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="font-semibold text-slate-900">04. Quote → PO → Accounts</p>
                <p className="text-slate-600 mt-1">
                  Lowest/fastest quote wins PO; GRN updates store stock & creates Supplier Bill in
                  Accounts.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {state.suppliers.map((sup) => {
              const supProducts = state.products.filter(
                (p) =>
                  p.preferredSupplierId === sup.id ||
                  sup.suppliedCategories.includes(p.category)
              );
              const incomingRfqs = state.productRequests.filter(
                (r) =>
                  r.status !== 'Rejected' &&
                  (r.rfqSentSupplierIds?.includes(sup.id) ||
                    r.quotes.some((q) => q.supplierId === sup.id) ||
                    (sup.approved && sup.suppliedCategories.includes(r.category)))
              );
              const supPos = state.purchaseOrders.filter((po) => po.supplierId === sup.id);
              const supBillsDue = state.supplierBills
                .filter((sb) => sb.supplierId === sup.id)
                .reduce((sum, sb) => sum + Math.max(0, sb.totalAmount - sb.paidAmount), 0);

              return (
                <div
                  key={sup.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">{sup.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {sup.rating.toFixed(1)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <StatusText status={sup.approved ? 'Approved' : 'Suspended'} />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">{sup.name}</h3>
                      <p className="text-slate-600">{sup.category}</p>
                    </div>
                    <Truck className="w-5 h-5 text-brand shrink-0" />
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-slate-100">
                    <div>
                      <span className="text-slate-500">GSTIN</span>
                      <p className="font-mono font-semibold text-slate-900 truncate">{sup.gstin}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Terms & Lead</span>
                      <p className="font-semibold text-slate-900">
                        {sup.paymentTerms} · {sup.leadTimeDays}d
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">POs / Due</span>
                      <p className="font-mono font-semibold text-slate-900">
                        {supPos.length} POs · {formatINR(supBillsDue)}
                      </p>
                    </div>
                  </div>

                  {/* Mapped Catalogue Products */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        Catalogue Products Supplied ({supProducts.length})
                      </span>
                      <span className="text-[11px] text-slate-500">Click SKU to request PO</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {supProducts.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => openRequestForProduct(prod)}
                          className="flex items-center gap-2 p-1.5 pr-2.5 bg-slate-50 hover:bg-brand-soft border border-slate-200 rounded-lg text-left transition-colors"
                          title={`Raise purchase request for ${prod.name}`}
                        >
                          {prod.imageUrl && (
                            <ImageWithFallback
                              src={prod.imageUrl}
                              alt={prod.name}
                              className="w-7 h-7 rounded object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-slate-900 truncate max-w-[165px]">
                              {prod.name}
                            </p>
                            <p className="text-[10px] font-mono text-slate-500">
                              {formatINR(prod.standardPrice)}/{prod.unit}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Incoming Requests / RFQs for this Supplier */}
                  <div className="space-y-2">
                    <span className="block font-semibold text-slate-900">
                      Incoming Product Requests & RFQs ({incomingRfqs.length})
                    </span>
                    {incomingRfqs.length === 0 ? (
                      <p className="text-slate-500 bg-slate-50 p-2.5 rounded-lg">
                        No open RFQs in {sup.suppliedCategories.join(', ')}.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                        {incomingRfqs.slice(0, 3).map((req) => {
                          const myQuote = req.quotes.find((q) => q.supplierId === sup.id);
                          const wonPo = req.selectedSupplierId === sup.id;
                          return (
                            <div
                              key={req.id}
                              className="p-2.5 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-slate-900 truncate">
                                  <span className="font-mono text-slate-600">{req.id}</span> ·{' '}
                                  {req.productName} ({req.quantity} {req.unit})
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  By {req.employeeName} ·{' '}
                                  {wonPo
                                    ? `PO ${req.poNumber} Awarded`
                                    : myQuote
                                      ? `Quoted ${formatINR(myQuote.unitPrice)}/${req.unit}`
                                      : req.status === 'Pending Admin Review'
                                        ? 'Awaiting Admin Approval'
                                        : 'Awaiting Supplier Quote'}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {sup.approved &&
                                  req.status !== 'Pending Admin Review' &&
                                  req.status !== 'Ordered' &&
                                  req.status !== 'Delivered' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setQSupplierId(sup.id);
                                        const prod = state.products.find(
                                          (p) => p.id === req.productId
                                        );
                                        setQUnitPrice(
                                          myQuote?.unitPrice || prod?.standardPrice || 1500
                                        );
                                        setQuoteModalReq(req);
                                      }}
                                      className="px-2.5 py-1 text-[11px] font-medium text-brand bg-brand-soft rounded-md whitespace-nowrap"
                                    >
                                      {myQuote ? 'Update Quote' : 'Submit Quote'}
                                    </button>
                                  )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedReqId(req.id);
                                    setSubTab('requests');
                                  }}
                                  className="px-2 py-1 text-[11px] font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
                                >
                                  Open
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-slate-500">
                      {sup.city} · {sup.contactNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSupplierApproval(sup.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                        sup.approved
                          ? 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          : 'bg-emerald-700 text-white border-emerald-700'
                      }`}
                    >
                      {sup.approved ? 'Suspend Vendor' : 'Approve Vendor'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: RAISE MATERIAL / PURCHASE REQUEST */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleRaiseRequest}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Raise Material Purchase Request (From Catalogue)
              </h3>
              <button type="button" onClick={() => setShowRequestModal(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Select Product SKU</label>
                <select
                  value={reqProductId}
                  onChange={(e) => setReqProductId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {state.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} · {p.name} ({formatINR(p.standardPrice)}/{p.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Quantity Required</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={reqQty}
                  onChange={(e) => setReqQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Urgency</label>
                <select
                  value={reqUrgency}
                  onChange={(e) => setReqUrgency(e.target.value as ProductRequest['urgency'])}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Link Service Job / Site</label>
                <select
                  value={reqJobId}
                  onChange={(e) => setReqJobId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="">Central Warehouse Stock</option>
                  {state.bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} · {b.customerName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Required By Date</label>
                <input
                  type="date"
                  value={reqDate}
                  onChange={(e) => setReqDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Reason / Site Note</label>
                <input
                  required
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <label className="col-span-2 flex items-center gap-2 text-slate-700">
                <input
                  type="checkbox"
                  checked={reqAutoApprove}
                  onChange={(e) => setReqAutoApprove(e.target.checked)}
                />
                <span>Auto-approve & dispatch RFQ to matching Approved Suppliers</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="px-4 py-2 text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-brand text-white rounded-lg font-medium">
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: SEND RFQ TO APPROVED SUPPLIERS */}
      {rfqTargetReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSendRfq}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Dispatch RFQ · {rfqTargetReq.productName}
            </h3>
            <p className="text-slate-600">
              Select Approved Suppliers to receive quotation request for {rfqTargetReq.quantity}{' '}
              {rfqTargetReq.unit}:
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {approvedSuppliers.map((sup) => {
                const checked = rfqSupplierIds.includes(sup.id);
                return (
                  <label
                    key={sup.id}
                    className="flex items-start gap-2.5 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setRfqSupplierIds((prev) =>
                          checked ? prev.filter((id) => id !== sup.id) : [...prev, sup.id]
                        )
                      }
                      className="mt-0.5"
                    />
                    <div>
                      <p className="font-semibold text-slate-900">{sup.name}</p>
                      <p className="text-slate-500">
                        {sup.city} · {sup.category} · {sup.paymentTerms}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRfqTargetReq(null)}
                className="px-4 py-2 text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-brand text-white rounded-lg font-medium">
                Send RFQ ({rfqSupplierIds.length})
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ENTER / UPDATE SUPPLIER QUOTE */}
      {quoteModalReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSaveQuote}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Record Supplier Quote · {quoteModalReq.id}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Approved Supplier</label>
                <select
                  value={qSupplierId}
                  onChange={(e) => setQSupplierId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {approvedSuppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Unit Price (INR)</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={qUnitPrice}
                  onChange={(e) => setQUnitPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">GST %</label>
                <select
                  value={qTaxPercent}
                  onChange={(e) => setQTaxPercent(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-mono"
                >
                  <option value={18}>18%</option>
                  <option value={12}>12%</option>
                  <option value={28}>28%</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Availability</label>
                <select
                  value={qAvailability}
                  onChange={(e) =>
                    setQAvailability(e.target.value as 'In Stock' | '2 Days' | '5 Days')
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="2 Days">2 Days</option>
                  <option value="5 Days">5 Days</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Delivery Time</label>
                <input
                  value={qDeliveryTime}
                  onChange={(e) => setQDeliveryTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Warranty Terms</label>
                <input
                  value={qWarranty}
                  onChange={(e) => setQWarranty(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuoteModalReq(null)}
                className="px-4 py-2 text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-brand text-white rounded-lg font-medium">
                Save Vendor Quote
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD PRODUCT SKU */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddProduct}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">Add New Product SKU to Catalogue</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Product Name</label>
                <input
                  required
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  placeholder="e.g. Havells 63A 4-Pole RCCB"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Category</label>
                <select
                  value={prodForm.category}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, category: e.target.value as ProductItem['category'] })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Electrical Materials">Electrical Materials</option>
                  <option value="Wires and Cables">Wires and Cables</option>
                  <option value="Lift Components">Lift Components</option>
                  <option value="Inverter Equipment">Inverter Equipment</option>
                  <option value="Batteries">Batteries</option>
                  <option value="Plumbing Materials">Plumbing Materials</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Preferred Approved Supplier</label>
                <select
                  value={prodForm.preferredSupplierId}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, preferredSupplierId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {approvedSuppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Brand</label>
                <input
                  required
                  value={prodForm.brand}
                  onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Model / HSN</label>
                <input
                  required
                  value={prodForm.modelNumber}
                  onChange={(e) => setProdForm({ ...prodForm, modelNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Standard Rate (INR)</label>
                <input
                  type="number"
                  value={prodForm.standardPrice}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, standardPrice: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Initial Stock Qty</label>
                <input
                  type="number"
                  value={prodForm.stockQty}
                  onChange={(e) => setProdForm({ ...prodForm, stockQty: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Technical Specifications</label>
                <input
                  required
                  value={prodForm.specifications}
                  onChange={(e) => setProdForm({ ...prodForm, specifications: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">
                  Product Image (Upload custom or auto-match category photo)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setProdForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="flex-1 text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-200 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700"
                  />
                  {prodForm.imageUrl && (
                    <ImageWithFallback
                      src={prodForm.imageUrl}
                      alt="Product preview"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="px-4 py-2 text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-brand text-white rounded-lg font-medium">
                Save SKU
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD APPROVED SUPPLIER */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddSupplier}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">Register Approved Supplier</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Supplier Company Name</label>
                <input
                  required
                  value={supForm.name}
                  onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">GSTIN</label>
                <input
                  required
                  value={supForm.gstin}
                  onChange={(e) => setSupForm({ ...supForm, gstin: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Phone Number</label>
                <input
                  required
                  value={supForm.contactNumber}
                  onChange={(e) => setSupForm({ ...supForm, contactNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">City</label>
                <input
                  required
                  value={supForm.city}
                  onChange={(e) => setSupForm({ ...supForm, city: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Payment Terms</label>
                <input
                  value={supForm.paymentTerms}
                  onChange={(e) => setSupForm({ ...supForm, paymentTerms: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={supForm.email}
                  onChange={(e) => setSupForm({ ...supForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddSupplierModal(false)}
                className="px-4 py-2 text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-brand text-white rounded-lg font-medium">
                Approve & Register Supplier
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: PRINTABLE FORMAL PURCHASE ORDER DOCUMENT */}
      {previewPo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl p-6 space-y-5 shadow-2xl text-xs">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">{COMPANY_INFO.name}</h2>
                <p className="text-slate-600 mt-0.5">{COMPANY_INFO.address}</p>
                <p className="font-mono text-slate-700 mt-0.5">GSTIN: {COMPANY_INFO.gstin}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-brand">PURCHASE ORDER</p>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{previewPo.poNumber}</p>
                <p className="font-mono text-slate-500">Date: {previewPo.poDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <span className="text-slate-500">Vendor / Supplier</span>
                <p className="font-bold text-slate-900 mt-0.5">{previewPo.supplierName}</p>
                <p className="font-mono text-slate-700">GSTIN: {previewPo.supplierGstin}</p>
              </div>
              <div>
                <span className="text-slate-500">Deliver To</span>
                <p className="font-medium text-slate-900 mt-0.5">{previewPo.deliveryAddress}</p>
                <p className="font-mono text-slate-600">Expected: {previewPo.expectedDelivery}</p>
              </div>
            </div>

            <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Rate</th>
                  <th className="py-2.5 px-3 text-right">GST</th>
                  <th className="py-2.5 px-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-3 font-medium text-slate-900">{previewPo.productName}</td>
                  <td className="py-3 px-3 text-right font-mono">
                    {previewPo.quantity} {previewPo.unit}
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    {formatINR(previewPo.unitPrice)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono">{previewPo.taxPercent}%</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                    {formatINR(previewPo.totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="flex items-center justify-between pt-2">
              <StatusText status={previewPo.status} />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-medium inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print PO</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPo(null)}
                  className="px-4 py-2 bg-brand text-white rounded-lg font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
