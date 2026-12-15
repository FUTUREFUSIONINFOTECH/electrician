import React, { useState } from 'react';
import { AlertTriangle, Building2, PackageCheck } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { formatINR, StatusText } from '../shared/StatusText';

export const PurchaseDashboardSection: React.FC<{
  onNavigateModule: (tab: string) => void;
}> = ({ onNavigateModule }) => {
  const {
    state,
    approveProductRequestToPurchase,
    markPurchaseDelivered,
    submitProductRequest,
  } = useSystem();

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
  const totalPoSpend = state.purchaseOrders.reduce((s, po) => s + po.totalAmount, 0);
  const supplierPayablesDue = state.supplierBills.reduce(
    (s, sb) => s + Math.max(0, sb.totalAmount - sb.paidAmount),
    0
  );
  const pendingLocalBills = state.localPurchases.filter(
    (l) => l.status === 'Pending Accounts Review'
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <button
          type="button"
          onClick={() => onNavigateModule('procurement_requests')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4"
        >
          <span className="text-xs text-slate-500">Pending Approval</span>
          <p className="text-2xl font-mono font-bold text-amber-700 mt-1 tabular-nums">
            {pendingApprovals.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Material requests</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateModule('procurement_requests')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4"
        >
          <span className="text-xs text-slate-500">Active RFQs</span>
          <p className="text-2xl font-mono font-bold text-brand mt-1 tabular-nums">
            {openRfqs.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Quote comparison</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateModule('procurement_pos')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4"
        >
          <span className="text-xs text-slate-500">Open POs</span>
          <p className="text-2xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
            {openPos.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting GRN</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateModule('procurement_catalogue')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4"
        >
          <span className="text-xs text-slate-500">Low Stock SKUs</span>
          <p className="text-2xl font-mono font-bold text-red-700 mt-1 tabular-nums">
            {lowStockProducts.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Below reorder level</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateModule('procurement_pos')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4"
        >
          <span className="text-xs text-slate-500">Total PO Value</span>
          <p className="text-xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
            {formatINR(totalPoSpend)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {state.purchaseOrders.length} orders
          </p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateModule('procurement_local_bills')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4"
        >
          <span className="text-xs text-slate-500">Supplier Due</span>
          <p className="text-xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
            {formatINR(supplierPayablesDue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {pendingLocalBills.length} outside bills
          </p>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Low Stock & Reorder Queue ({lowStockProducts.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Products below minimum reorder threshold — raise instant RFQ.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('procurement_catalogue')}
              className="text-xs font-medium text-brand hover:underline"
            >
              Full Catalogue
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="p-6 border border-dashed border-slate-200 rounded-lg text-center text-xs text-slate-500">
              All catalogue SKUs are adequately stocked above reorder levels.
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="p-3 border border-slate-200 rounded-xl flex items-center gap-3"
                >
                  <ImageWithFallback
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-semibold text-slate-900 truncate">{prod.name}</p>
                    <p className="text-slate-500 mt-0.5">
                      Stock:{' '}
                      <span className="font-mono font-bold text-red-700">
                        {prod.stockQty} {prod.unit}
                      </span>{' '}
                      · Reorder at {prod.reorderLevel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      submitProductRequest({
                        productId: prod.id,
                        employeeId: state.employees[0]?.id || 'EMP-101',
                        productName: prod.name,
                        category: prod.category,
                        brandModel: `${prod.brand} ${prod.modelNumber}`,
                        quantity: Math.max(prod.reorderLevel * 2, 4),
                        unit: prod.unit,
                        urgency: 'Urgent',
                        requiredDate: '2026-12-16',
                        reason: `Auto-restock triggered from Low Stock queue (${prod.stockQty} left)`,
                        autoApprove: true,
                      });
                      onNavigateModule('procurement_requests');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg whitespace-nowrap shrink-0"
                  >
                    Restock RFQ
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Purchase Action Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Approve pending requests or confirm incoming PO deliveries (GRN).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('procurement_pos')}
              className="text-xs font-medium text-brand hover:underline"
            >
              All POs
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            {pendingApprovals.map((req) => (
              <div
                key={req.id}
                className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {req.productImageUrl && (
                    <ImageWithFallback
                      src={req.productImageUrl}
                      alt={req.productName}
                      className="w-11 h-11 rounded-lg object-cover border border-amber-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {req.id} · {req.productName}
                    </p>
                    <p className="text-slate-600 truncate">
                      {req.quantity} {req.unit} · Requested by {req.employeeName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => approveProductRequestToPurchase(req.id)}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg whitespace-nowrap shrink-0"
                >
                  Approve & RFQ
                </button>
              </div>
            ))}

            {openPos.map((po) => (
              <div
                key={po.poNumber}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    <span className="font-mono">{po.poNumber}</span> · {po.productName}
                  </p>
                  <p className="text-slate-600 truncate">
                    {po.supplierName} · {formatINR(po.totalAmount)} ·{' '}
                    <StatusText status={po.status} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => markPurchaseDelivered(po.requestId)}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>Confirm GRN</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Active Product Catalogue Snapshot ({state.products.length} SKUs)
          </h2>
          <button
            type="button"
            onClick={() => onNavigateModule('procurement_catalogue')}
            className="text-xs font-medium text-brand hover:underline"
          >
            Manage Stock & SKUs →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          {state.products.slice(0, 6).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onNavigateModule('procurement_catalogue')}
              className="text-left border border-slate-200 hover:border-blue-300 rounded-xl overflow-hidden bg-white transition-colors"
            >
              <div className="h-24 bg-slate-100 border-b border-slate-200 overflow-hidden">
                <ImageWithFallback
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5 text-xs">
                <p className="font-semibold text-slate-900 truncate">{p.name}</p>
                <div className="flex items-center justify-between mt-1 font-mono text-[11px]">
                  <span className="text-slate-600">{formatINR(p.standardPrice)}</span>
                  <span
                    className={
                      p.stockQty <= p.reorderLevel
                        ? 'text-red-700 font-semibold'
                        : 'text-emerald-700 font-semibold'
                    }
                  >
                    {p.stockQty} {p.unit}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const PurchaseLocalBillsSection: React.FC = () => {
  const { state } = useSystem();
  const [selectedBillId, setSelectedBillId] = useState<string>(
    state.localPurchases[0]?.id || ''
  );
  const selectedLocalBill =
    state.localPurchases.find((l) => l.id === selectedBillId) || state.localPurchases[0];
  const supplierPayablesDue = state.supplierBills.reduce(
    (s, sb) => s + Math.max(0, sb.totalAmount - sb.paidAmount),
    0
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Outside / Local Shop Purchase Bills ({state.localPurchases.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Market purchases & urgent shop bills logged from Mobile Apps with receipt photos.
            </p>
          </div>
          <div className="space-y-2.5">
            {state.localPurchases.map((lp) => {
              const active = lp.id === selectedLocalBill?.id;
              return (
                <button
                  key={lp.id}
                  type="button"
                  onClick={() => setSelectedBillId(lp.id)}
                  className={`w-full text-left p-3 rounded-xl border flex gap-3 transition-colors ${
                    active
                      ? 'border-brand bg-brand-soft/40'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <ImageWithFallback
                    src={lp.billPhotoUrl}
                    alt={lp.shopName || lp.id}
                    className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-slate-900">{lp.id}</span>
                      <StatusText status={lp.status} />
                    </div>
                    <p className="font-semibold text-slate-900 truncate mt-0.5">
                      {lp.shopName || 'Local Hardware Shop'}
                    </p>
                    <p className="text-slate-500 truncate">
                      {lp.employeeName} ·{' '}
                      <span className="font-mono font-semibold text-slate-800">
                        {lp.amount ? formatINR(lp.amount) : 'TBD'}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          {selectedLocalBill ? (
            <>
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-xs font-mono text-slate-500">
                    {selectedLocalBill.id} · {selectedLocalBill.purchaseDate}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {selectedLocalBill.shopName || 'Pending Shop Details'}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Logged by {selectedLocalBill.employeeName}
                    {selectedLocalBill.serviceJobId
                      ? ` · Job ${selectedLocalBill.serviceJobId}`
                      : ''}
                  </p>
                </div>
                <StatusText status={selectedLocalBill.status} />
              </div>
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ImageWithFallback
                  src={selectedLocalBill.billPhotoUrl}
                  alt="Local shop bill receipt"
                  className="w-full max-h-72 object-contain bg-slate-900/5"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div>
                  <span className="text-slate-500">Bill No.</span>
                  <p className="font-mono font-semibold text-slate-900">
                    {selectedLocalBill.billNumber || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Bill Amount</span>
                  <p className="font-mono font-bold text-slate-900">
                    {selectedLocalBill.amount ? formatINR(selectedLocalBill.amount) : 'Pending'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Reimbursement</span>
                  <p className="font-semibold text-slate-900">
                    {selectedLocalBill.paidPersonally ? 'Paid Personally' : 'Company Cash'}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <span className="text-slate-500">Items & Remarks</span>
                  <p className="text-slate-800 mt-0.5">
                    {selectedLocalBill.productDetails || selectedLocalBill.remarks || '—'}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500">No outside/local purchase bills uploaded.</p>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand" />
            <h3 className="text-sm font-semibold text-slate-900">
              Supplier PO Bills & Payment Status ({state.supplierBills.length})
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-600">
            Total Outstanding: {formatINR(supplierPayablesDue)}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2.5 px-4 font-medium">Bill / PO</th>
                <th className="py-2.5 px-4 font-medium">Supplier</th>
                <th className="py-2.5 px-4 font-medium">Materials</th>
                <th className="py-2.5 px-4 font-medium text-right">Total</th>
                <th className="py-2.5 px-4 font-medium text-right">Paid</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.supplierBills.map((sb) => (
                <tr key={sb.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 font-mono">
                    <p className="font-semibold text-slate-900">{sb.supplierBillNumber}</p>
                    <p className="text-[11px] text-slate-500">PO: {sb.poNumber}</p>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">{sb.supplierName}</td>
                  <td className="py-3 px-4 text-slate-600">{sb.productSummary}</td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                    {formatINR(sb.totalAmount)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-700">
                    {formatINR(sb.paidAmount)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText status={sb.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
