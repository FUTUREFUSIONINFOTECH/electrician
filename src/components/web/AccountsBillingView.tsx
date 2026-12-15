import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  IndianRupee,
  Plus,
  Receipt,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import {
  GstInvoice,
  LocalPurchaseEntry,
  PaymentMode,
  QuotationEstimate,
  SupplierBill,
} from '../../types/system';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { InvoicePreviewModal } from '../shared/InvoicePreviewModal';
import { formatINR, StatusText } from '../shared/StatusText';

type AccountsSubTab =
  | 'local_bills'
  | 'invoices'
  | 'supplier_bills'
  | 'reimbursements'
  | 'estimates'
  | 'ledger';

export const AccountsBillingView: React.FC = () => {
  const {
    state,
    verifyLocalPurchaseBill,
    rejectLocalPurchaseBill,
    createGstInvoice,
    createEstimate,
    convertEstimateToInvoice,
    recordCustomerPayment,
    payReimbursement,
    verifySupplierBill,
    paySupplierBill,
    addAccountTransaction,
    shareInvoiceNotification,
  } = useSystem();

  const [subTab, setSubTab] = useState<AccountsSubTab>('local_bills');

  // Local Shop Bill Review State
  const [selectedBillId, setSelectedBillId] = useState<string>(
    state.localPurchases[0]?.id || ''
  );
  const selectedBill: LocalPurchaseEntry | undefined =
    state.localPurchases.find((l) => l.id === selectedBillId) || state.localPurchases[0];

  const [verifyForm, setVerifyForm] = useState({
    shopName: selectedBill?.shopName || 'Sri Vinayaka Electricals',
    billNumber: selectedBill?.billNumber || 'CM-4092',
    amount: selectedBill?.amount || 11080,
    taxAmount: selectedBill?.taxAmount || 1690,
    productDetails: selectedBill?.productDetails || 'Copper cable, 32A MCB & PVC pipes',
    accountsRemarks: 'Original bill photo verified against job site.',
    createReimbursement: true,
  });

  const selectBillForReview = (bill: LocalPurchaseEntry) => {
    setSelectedBillId(bill.id);
    setVerifyForm({
      shopName: bill.shopName || '',
      billNumber: bill.billNumber || '',
      amount: bill.amount || 0,
      taxAmount: bill.taxAmount || Math.round((bill.amount || 0) * 0.1525),
      productDetails: bill.productDetails || bill.remarks || '',
      accountsRemarks: bill.accountsRemarks || 'Verified against field job assignment.',
      createReimbursement: bill.paidPersonally,
    });
  };

  // Document Previews & Customer Payment Modal
  const [previewInvoice, setPreviewInvoice] = useState<GstInvoice | null>(null);
  const [previewEstimate, setPreviewEstimate] = useState<QuotationEstimate | null>(null);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<GstInvoice | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payMode, setPayMode] = useState<PaymentMode>('UPI');
  const [payRef, setPayRef] = useState('');

  // Supplier Bill Verification & Payment State
  const [editingBillRefId, setEditingBillRefId] = useState<string | null>(null);
  const [supplierBillRefInput, setSupplierBillRefInput] = useState('');
  const [paySupplierModal, setPaySupplierModal] = useState<SupplierBill | null>(null);
  const [supPayAmount, setSupPayAmount] = useState<number>(0);
  const [supPayMode, setSupPayMode] = useState<PaymentMode>('Bank Transfer');

  // New Invoice Modal (with optional Completed Job loader)
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [invForm, setInvForm] = useState({
    customerId: state.customers[0]?.id || '',
    serviceJobId: '',
    serviceDescription: 'Electrical Panel & Wiring Maintenance',
    hsnSac: '995461',
    taxableAmount: 10000,
    gstRate: 18,
  });

  // New Estimate Modal
  const [showNewEstModal, setShowNewEstModal] = useState(false);
  const [estForm, setEstForm] = useState({
    customerId: state.customers[0]?.id || '',
    description: 'Inverter & Battery Backup System Estimate',
    labourCharges: 2000,
    materialCharges: 18000,
    additionalCharges: 500,
    discount: 500,
  });

  // Manual Ledger Entry Modal & Filter
  const [ledgerFilter, setLedgerFilter] = useState<'All' | 'Income' | 'Expense'>('All');
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [txnForm, setTxnForm] = useState({
    type: 'Expense' as 'Income' | 'Expense',
    category: 'Office Rent & Utilities',
    description: '',
    amount: 5000,
    mode: 'Bank Transfer' as PaymentMode,
    reference: '',
    relatedParty: '',
  });

  // Financial Aggregations across the entire system
  const totalRevenueBilled = state.invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = state.invoices.reduce((s, i) => s + i.amountReceived, 0);
  const totalReceivablesDue = state.invoices.reduce((s, i) => s + i.balanceAmount, 0);

  const pendingSupplierPayables = state.supplierBills.reduce(
    (s, sb) => s + Math.max(0, sb.totalAmount - sb.paidAmount),
    0
  );
  const pendingReimbursementsTotal = state.reimbursements
    .filter((r) => r.status !== 'Paid' && r.status !== 'Rejected')
    .reduce((s, r) => s + r.approvedAmount, 0);
  const totalPendingPayables = pendingSupplierPayables + pendingReimbursementsTotal;

  const totalIncome = state.transactions
    .filter((t) => t.type === 'Income')
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = state.transactions
    .filter((t) => t.type === 'Expense')
    .reduce((s, t) => s + t.amount, 0);

  const outputGst = state.invoices.reduce((s, i) => s + i.cgst + i.sgst, 0);
  const inputGstFromPOs = state.purchaseOrders.reduce((s, po) => {
    const taxable = Math.round(po.unitPrice * po.quantity);
    return s + Math.max(0, po.totalAmount - taxable);
  }, 0);
  const inputGstFromLocalBills = state.localPurchases
    .filter((l) => l.status === 'Verified' || l.status === 'Completed')
    .reduce((s, l) => s + (l.taxAmount || 0), 0);
  const totalInputGst = inputGstFromPOs + inputGstFromLocalBills;
  const netGstPayable = Math.max(0, outputGst - totalInputGst);

  const pendingLocalBillsCount = state.localPurchases.filter(
    (l) => l.status === 'Pending Accounts Review'
  ).length;
  const openSupplierBillsCount = state.supplierBills.filter((b) => b.status !== 'Paid').length;
  const pendingReimbursementsCount = state.reimbursements.filter(
    (r) => r.status !== 'Paid' && r.status !== 'Rejected'
  ).length;

  const completedJobsForBilling = state.bookings.filter(
    (b) => b.status === 'Work Completed' || b.status === 'Payment Pending'
  );

  const filteredTransactions = state.transactions.filter(
    (t) => ledgerFilter === 'All' || t.type === ledgerFilter
  );

  const exportCsvReport = () => {
    const headers = ['ID', 'Date', 'Type', 'Category', 'Description', 'Amount_INR', 'Mode', 'Party'];
    const rows = state.transactions.map((t) => [
      t.id,
      t.date,
      t.type,
      t.category,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount,
      t.mode,
      `"${t.relatedParty || ''}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Service_Management_System_Accounts_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBill) return;
    verifyLocalPurchaseBill(selectedBill.id, verifyForm);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalInvoice || payAmount <= 0) return;
    recordCustomerPayment({
      invoiceId: paymentModalInvoice.id,
      amount: payAmount,
      mode: payMode,
      reference: payRef || `TXN-${Date.now().toString().slice(-5)}`,
      receivedBy: 'Lakshmi Narayanan (Accounts)',
    });
    setPaymentModalInvoice(null);
  };

  const handlePaySupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paySupplierModal || supPayAmount <= 0) return;
    paySupplierBill(paySupplierModal.id, supPayMode, supPayAmount);
    setPaySupplierModal(null);
  };

  const handleManualTxnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txnForm.description.trim() || txnForm.amount <= 0) return;
    addAccountTransaction({
      date: new Date().toISOString().slice(0, 10),
      type: txnForm.type,
      category: txnForm.category,
      description: txnForm.description.trim(),
      amount: txnForm.amount,
      mode: txnForm.mode,
      reference: txnForm.reference.trim() || `MAN-${Date.now().toString().slice(-4)}`,
      relatedParty: txnForm.relatedParty.trim() || undefined,
      enteredBy: 'Lakshmi Narayanan (Accounts)',
    });
    setShowLedgerModal(false);
    setTxnForm({
      type: 'Expense',
      category: 'Office Rent & Utilities',
      description: '',
      amount: 5000,
      mode: 'Bank Transfer',
      reference: '',
      relatedParty: '',
    });
  };

  const handlePopulateFromJob = (jobId: string) => {
    if (!jobId) {
      setInvForm((f) => ({ ...f, serviceJobId: '' }));
      return;
    }
    const job = state.bookings.find((b) => b.id === jobId);
    if (!job) return;
    setInvForm({
      customerId: job.customerId,
      serviceJobId: job.id,
      serviceDescription: `${job.serviceCategory} Service — ${job.workDescription}`,
      hsnSac: job.serviceCategory === 'Plumbing' ? '995462' : '995461',
      taxableAmount: job.agreedAmount,
      gstRate: 18,
    });
  };

  return (
    <div className="space-y-5">
      {/* 5-Card Top Company Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-500">Total Revenue Billed</span>
          <p className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatINR(totalRevenueBilled)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {state.invoices.length} GST Tax Invoices
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-500">Total Cash Collected</span>
          <p className="text-lg font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {formatINR(totalCollected)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {state.payments.length} recorded receipts
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-500">Customer Receivables</span>
          <p className="text-lg font-bold font-mono tabular-nums text-amber-700 mt-1">
            {formatINR(totalReceivablesDue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {state.invoices.filter((i) => i.balanceAmount > 0).length} open balances
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-500">Pending Payables</span>
          <p className="text-lg font-bold font-mono tabular-nums text-red-700 mt-1">
            {formatINR(totalPendingPayables)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {openSupplierBillsCount} PO bills · {pendingReimbursementsCount} staff claims
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-500">Net Cash Position</span>
          <p className="text-lg font-bold font-mono tabular-nums text-brand mt-1">
            {formatINR(totalIncome - totalExpense)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Outflow: {formatINR(totalExpense)}
          </p>
        </div>
      </div>

      {/* Sub-navigation & Top Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto max-w-full">
          {(
            [
              { id: 'local_bills', label: `Local Shop Bills (${pendingLocalBillsCount} Pending)` },
              { id: 'invoices', label: `GST Invoices (${state.invoices.length})` },
              { id: 'supplier_bills', label: `PO Supplier Bills (${openSupplierBillsCount} Due)` },
              { id: 'reimbursements', label: `Staff Reimbursements (${pendingReimbursementsCount})` },
              { id: 'estimates', label: `Estimates (${state.estimates.length})` },
              { id: 'ledger', label: `General Ledger & GST` },
            ] as { id: AccountsSubTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subTab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowLedgerModal(true)}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Office Expense / Receipt</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewEstModal(true)}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Estimate</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewInvoiceModal(true)}
            className="px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate GST Invoice</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Local Shop Bill Queue */}
      {subTab === 'local_bills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-xs text-slate-500">
              Emergency hardware bills snapped on-site in the Field Employee App arrive here directly
              for verification and staff reimbursement.
            </div>
            {state.localPurchases.map((bill) => {
              const active = bill.id === selectedBill?.id;
              return (
                <button
                  key={bill.id}
                  type="button"
                  onClick={() => selectBillForReview(bill)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    active
                      ? 'bg-white border-brand ring-1 ring-blue-600/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900">{bill.id}</span>
                    <StatusText status={bill.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mt-1.5">
                    {bill.shopName || 'Shop name pending Accounts entry'}
                  </p>
                  <div className="flex items-center justify-between text-xs text-slate-600 mt-1">
                    <span>
                      {bill.employeeName} · {bill.purchaseDate}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {bill.amount ? formatINR(bill.amount) : 'Amount TBD'}
                    </span>
                  </div>
                  {bill.duplicateWarning && (
                    <p className="text-[11px] font-medium text-red-700 mt-1.5">
                      Potential duplicate bill number detected
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {selectedBill && (
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5 space-y-2">
                <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-brand" />
                  <span>Uploaded Shop Bill Photo</span>
                </p>
                <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                  <ImageWithFallback
                    src={selectedBill.billPhotoUrl}
                    alt={`Local shop bill ${selectedBill.id}`}
                    className="w-full h-80 object-cover"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Linked Job: {selectedBill.serviceJobId || 'General'} ·{' '}
                  {selectedBill.paidPersonally ? 'Employee Paid Personally' : 'Company Petty Cash'}
                </p>
              </div>

              <form onSubmit={handleVerifySubmit} className="md:col-span-7 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-mono font-semibold text-slate-900">{selectedBill.id}</span>
                  <StatusText status={selectedBill.status} />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Shop Name</label>
                  <input
                    required
                    value={verifyForm.shopName}
                    onChange={(e) => setVerifyForm({ ...verifyForm, shopName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-600 mb-1">Bill Number</label>
                    <input
                      required
                      value={verifyForm.billNumber}
                      onChange={(e) =>
                        setVerifyForm({ ...verifyForm, billNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Total (INR)</label>
                    <input
                      required
                      type="number"
                      value={verifyForm.amount}
                      onChange={(e) =>
                        setVerifyForm({ ...verifyForm, amount: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Input GST (INR)</label>
                    <input
                      type="number"
                      value={verifyForm.taxAmount}
                      onChange={(e) =>
                        setVerifyForm({ ...verifyForm, taxAmount: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Product / Material Details</label>
                  <input
                    required
                    value={verifyForm.productDetails}
                    onChange={(e) =>
                      setVerifyForm({ ...verifyForm, productDetails: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Accounts Verification Remarks</label>
                  <input
                    value={verifyForm.accountsRemarks}
                    onChange={(e) =>
                      setVerifyForm({ ...verifyForm, accountsRemarks: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>

                <label className="flex items-center gap-2 pt-1 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={verifyForm.createReimbursement}
                    onChange={(e) =>
                      setVerifyForm({ ...verifyForm, createReimbursement: e.target.checked })
                    }
                    className="rounded border-slate-300"
                  />
                  <span>Queue Employee Reimbursement for {selectedBill.employeeName}</span>
                </label>

                {selectedBill.status === 'Pending Accounts Review' ? (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 px-3 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg inline-flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verify & Post Expense</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        rejectLocalPurchaseBill(selectedBill.id, 'Unclear bill / duplicate entry')
                      }
                      className="py-2 px-3 text-xs font-medium text-red-700 bg-white border border-slate-200 hover:bg-red-50 rounded-lg inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-600">
                    Verified by {selectedBill.verifiedBy || 'Accounts'} · {selectedBill.verifiedAt}
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GST Invoices & Customer Payments */}
      {subTab === 'invoices' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Invoice No.</th>
                    <th className="py-2.5 px-4 font-medium">Customer & Description</th>
                    <th className="py-2.5 px-4 font-medium text-right">Taxable + GST</th>
                    <th className="py-2.5 px-4 font-medium text-right">Total</th>
                    <th className="py-2.5 px-4 font-medium text-right">Received</th>
                    <th className="py-2.5 px-4 font-medium text-right">Balance</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                    <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        <p>{inv.id}</p>
                        <p className="text-[11px] font-normal text-slate-500">{inv.invoiceDate}</p>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-semibold text-slate-900">{inv.customerName}</p>
                        <p className="text-slate-500 truncate">{inv.serviceDescription}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        <p>{formatINR(inv.taxableAmount)}</p>
                        <p className="text-[11px] text-slate-400">
                          +GST {formatINR(inv.cgst + inv.sgst)} ({inv.gstRate}%)
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatINR(inv.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                        {formatINR(inv.amountReceived)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {formatINR(inv.balanceAmount)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={inv.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => setPreviewInvoice(inv)}
                          className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
                        >
                          Share / PDF
                        </button>
                        {inv.balanceAmount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentModalInvoice(inv);
                              setPayAmount(inv.balanceAmount);
                            }}
                            className="px-2.5 py-1 text-xs font-medium text-white bg-brand rounded-md"
                          >
                            Record Payment
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recorded Customer Payment Receipts */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold text-slate-900">
                  Customer Payment Receipts ({state.payments.length})
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Includes payments collected via Office Accounts, Field Technicians, and Customer
                  Android App UPI.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-700 tabular-nums">
                Total Collected: {formatINR(totalCollected)}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 px-4 font-medium">Receipt ID</th>
                    <th className="py-2 px-4 font-medium">Date</th>
                    <th className="py-2 px-4 font-medium">Customer & Invoice</th>
                    <th className="py-2 px-4 font-medium">Mode / UTR Ref</th>
                    <th className="py-2 px-4 font-medium">Collected By</th>
                    <th className="py-2 px-4 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                        {pay.id}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-600">{pay.paymentDate}</td>
                      <td className="py-2.5 px-4">
                        <p className="font-medium text-slate-900">{pay.customerName}</p>
                        <p className="font-mono text-[11px] text-brand">{pay.invoiceId}</p>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">
                        {pay.mode} · <span className="font-mono">{pay.reference}</span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{pay.receivedBy}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                        +{formatINR(pay.amountReceived)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PO Supplier Bills & Accounts Payable */}
      {subTab === 'supplier_bills' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Purchase Order Supplier Bills & Vendor Payables ({state.supplierBills.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Auto-created when Purchase Department issues a PO. Verify vendor tax invoice number
                against GRN delivery and release full or partial NEFT/UPI payment.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-red-700 tabular-nums whitespace-nowrap">
              Balance Due: {formatINR(pendingSupplierPayables)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Bill ID & PO</th>
                  <th className="py-2.5 px-4 font-medium">Approved Supplier</th>
                  <th className="py-2.5 px-4 font-medium">Supplier Invoice No.</th>
                  <th className="py-2.5 px-4 font-medium text-right">Total Bill</th>
                  <th className="py-2.5 px-4 font-medium text-right">Paid</th>
                  <th className="py-2.5 px-4 font-medium text-right">Balance Due</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.supplierBills.map((sb) => {
                  const balance = Math.max(0, sb.totalAmount - sb.paidAmount);
                  const matchedPo = state.purchaseOrders.find((p) => p.poNumber === sb.poNumber);
                  const editingRef = editingBillRefId === sb.id;
                  return (
                    <tr key={sb.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{sb.id}</p>
                        <p className="text-[11px] text-brand">
                          {sb.poNumber} {matchedPo ? `· ${matchedPo.status}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-semibold text-slate-900">{sb.supplierName}</p>
                        <p className="text-slate-500 truncate">{sb.productSummary}</p>
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {editingRef ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              value={supplierBillRefInput}
                              onChange={(e) => setSupplierBillRefInput(e.target.value)}
                              placeholder="Vendor Tax Inv #"
                              className="w-32 px-2 py-1 border border-slate-300 rounded font-mono text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                verifySupplierBill(sb.id, supplierBillRefInput);
                                setEditingBillRefId(null);
                              }}
                              className="px-2 py-1 bg-emerald-700 text-white rounded text-[11px]"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <div>
                            <p className="text-slate-900">{sb.supplierBillNumber}</p>
                            <p className="text-[11px] text-slate-400">{sb.billDate}</p>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatINR(sb.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                        {formatINR(sb.paidAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {formatINR(balance)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={sb.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        {sb.status === 'Pending Verification' && !editingRef && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBillRefId(sb.id);
                              setSupplierBillRefInput(sb.supplierBillNumber);
                            }}
                            className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-md inline-flex items-center gap-1"
                          >
                            <ShieldCheck className="w-3 h-3" />
                            <span>Verify Bill</span>
                          </button>
                        )}
                        {balance > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPaySupplierModal(sb);
                              setSupPayAmount(balance);
                              setSupPayMode('Bank Transfer');
                            }}
                            className="px-2.5 py-1 text-xs font-medium text-white bg-brand rounded-md"
                          >
                            Pay Supplier
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Employee Reimbursements */}
      {subTab === 'reimbursements' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Field Technician Reimbursements ({state.reimbursements.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Auto-generated whenever Accounts verifies a personally paid local shop hardware bill
                uploaded from the Employee Android App.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-amber-700 tabular-nums whitespace-nowrap">
              Claims Pending: {formatINR(pendingReimbursementsTotal)}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {state.reimbursements.map((r) => (
              <div
                key={r.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900">{r.id}</span>
                    <span aria-hidden="true">·</span>
                    <StatusText status={r.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{r.employeeName}</p>
                  <p className="text-slate-500">
                    Local Bill {r.localPurchaseId} · Shop Ref: {r.billReference} · Date:{' '}
                    <span className="font-mono">{r.requestDate}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-mono font-bold tabular-nums text-slate-900">
                    {formatINR(r.approvedAmount)}
                  </span>
                  {r.status !== 'Paid' ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => payReimbursement(r.id, 'UPI')}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg whitespace-nowrap"
                      >
                        Pay via UPI
                      </button>
                      <button
                        type="button"
                        onClick={() => payReimbursement(r.id, 'Bank Transfer')}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                      >
                        NEFT
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-emerald-700 font-medium whitespace-nowrap">
                      Settled via {r.mode || 'UPI'} ({r.paidDate || 'Today'})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Non-GST Estimates & Convert to GST Invoice */}
      {subTab === 'estimates' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Estimate No.</th>
                  <th className="py-2.5 px-4 font-medium">Customer & Scope</th>
                  <th className="py-2.5 px-4 font-medium text-right">Material + Labour</th>
                  <th className="py-2.5 px-4 font-medium text-right">Total Estimate</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.estimates.map((est) => (
                  <tr key={est.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      <p>{est.id}</p>
                      <p className="text-[11px] font-normal text-slate-500">{est.issueDate}</p>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900">{est.customerName}</p>
                      <p className="text-slate-500 truncate">{est.description}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {formatINR(est.materialCharges)} + {formatINR(est.labourCharges)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatINR(est.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={est.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => setPreviewEstimate(est)}
                        className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
                      >
                        Share / PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          convertEstimateToInvoice(est.id);
                          setSubTab('invoices');
                        }}
                        className="px-2.5 py-1 text-xs font-medium text-white bg-brand rounded-md inline-flex items-center gap-1"
                      >
                        <span>Convert to GST Invoice</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: General Ledger & GST Summary */}
      {subTab === 'ledger' && (
        <div className="space-y-5">
          {/* Output vs Input GST Filing Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-brand" />
                  <span>GST Tax Filing Summary (Output Tax vs Input Tax Credit)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Consolidated automatically from Customer GST Invoices, Purchase Orders, and Verified
                  Local Shop Tax Bills.
                </p>
              </div>
              <button
                type="button"
                onClick={exportCsvReport}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV Ledger</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500">Output GST (Sales Invoices)</span>
                <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                  {formatINR(outputGst)}
                </p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500">Input GST Credit (POs)</span>
                <p className="text-base font-bold font-mono tabular-nums text-emerald-700 mt-1">
                  {formatINR(inputGstFromPOs)}
                </p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500">Input GST Credit (Local Bills)</span>
                <p className="text-base font-bold font-mono tabular-nums text-emerald-700 mt-1">
                  {formatINR(inputGstFromLocalBills)}
                </p>
              </div>
              <div className="p-3.5 bg-brand-soft rounded-lg border border-slate-200">
                <span className="text-slate-700 font-medium">Net GST Liability</span>
                <p className="text-base font-bold font-mono tabular-nums text-brand mt-1">
                  {formatINR(netGstPayable)}
                </p>
              </div>
            </div>
          </div>

          {/* Complete Company Ledger Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-xs text-slate-900">
                  Income & Expense General Ledger ({filteredTransactions.length})
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-md text-[11px]">
                  {(['All', 'Income', 'Expense'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setLedgerFilter(f)}
                      className={`px-2.5 py-1 rounded font-medium ${
                        ledgerFilter === f
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span className="text-emerald-700 font-semibold">
                  Inflow: +{formatINR(totalIncome)}
                </span>
                <span className="text-red-700 font-semibold">
                  Outflow: -{formatINR(totalExpense)}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Txn ID</th>
                    <th className="py-2.5 px-4 font-medium">Date</th>
                    <th className="py-2.5 px-4 font-medium">Category & Description</th>
                    <th className="py-2.5 px-4 font-medium">Party</th>
                    <th className="py-2.5 px-4 font-medium">Mode / Ref</th>
                    <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-4 font-mono text-slate-600">{t.id}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {t.date}
                      </td>
                      <td className="py-2.5 px-4">
                        <p className="font-medium text-slate-900">{t.category}</p>
                        <p className="text-slate-500">{t.description}</p>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{t.relatedParty || '—'}</td>
                      <td className="py-2.5 px-4 text-slate-600">
                        {t.mode} · <span className="font-mono">{t.reference}</span>
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                          t.type === 'Income' ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {t.type === 'Income' ? '+' : '-'}
                        {formatINR(t.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Record Customer Invoice Payment */}
      {paymentModalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleRecordPayment}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-brand" />
              <span>Record Payment · {paymentModalInvoice.id}</span>
            </h3>
            <p className="text-xs text-slate-600">
              Customer: <strong>{paymentModalInvoice.customerName}</strong> · Current Balance:{' '}
              <span className="font-mono font-semibold">
                {formatINR(paymentModalInvoice.balanceAmount)}
              </span>
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Amount Received (INR)</label>
                <input
                  required
                  type="number"
                  min={1}
                  max={paymentModalInvoice.balanceAmount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Payment Mode</label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value as PaymentMode)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Online Gateway">Online Payment Gateway</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Transaction Reference</label>
                <input
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="UTR / UPI Ref / Cheque No."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalInvoice(null)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg"
              >
                Save & Recalculate Balance
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Pay Supplier Bill (Full or Partial) */}
      {paySupplierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handlePaySupplierSubmit}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Settle Supplier Payable · {paySupplierModal.poNumber}
            </h3>
            <p className="text-xs text-slate-600">
              Vendor: <strong>{paySupplierModal.supplierName}</strong> · Balance Due:{' '}
              <span className="font-mono font-semibold">
                {formatINR(paySupplierModal.totalAmount - paySupplierModal.paidAmount)}
              </span>
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Payment Amount (INR)</label>
                <input
                  required
                  type="number"
                  min={1}
                  max={paySupplierModal.totalAmount - paySupplierModal.paidAmount}
                  value={supPayAmount}
                  onChange={(e) => setSupPayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Settlement Mode</label>
                <select
                  value={supPayMode}
                  onChange={(e) => setSupPayMode(e.target.value as PaymentMode)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Bank Transfer">Bank Transfer (NEFT / RTGS)</option>
                  <option value="UPI">Corporate UPI</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaySupplierModal(null)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg"
              >
                Release Payment & Post Ledger
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Generate GST Invoice (with Completed Job loader) */}
      {showNewInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createGstInvoice({
                customerId: invForm.customerId,
                serviceJobId: invForm.serviceJobId || undefined,
                serviceDescription: invForm.serviceDescription,
                hsnSac: invForm.hsnSac,
                taxableAmount: invForm.taxableAmount,
                gstRate: invForm.gstRate,
              });
              setShowNewInvoiceModal(false);
              setSubTab('invoices');
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">Generate GST Tax Invoice</h3>
            <div className="space-y-3 text-xs">
              {completedJobsForBilling.length > 0 && (
                <div>
                  <label className="block text-slate-600 mb-1">
                    Load from Completed Service Job (Optional)
                  </label>
                  <select
                    value={invForm.serviceJobId}
                    onChange={(e) => handlePopulateFromJob(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50"
                  >
                    <option value="">-- Manual Invoice Entry --</option>
                    {completedJobsForBilling.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.id} · {job.customerName} ({formatINR(job.agreedAmount)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-slate-600 mb-1">Customer</label>
                <select
                  value={invForm.customerId}
                  onChange={(e) => setInvForm({ ...invForm, customerId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {state.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Service / Work Description</label>
                <input
                  required
                  value={invForm.serviceDescription}
                  onChange={(e) => setInvForm({ ...invForm, serviceDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-600 mb-1">HSN / SAC</label>
                  <input
                    value={invForm.hsnSac}
                    onChange={(e) => setInvForm({ ...invForm, hsnSac: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Taxable (INR)</label>
                  <input
                    type="number"
                    value={invForm.taxableAmount}
                    onChange={(e) =>
                      setInvForm({ ...invForm, taxableAmount: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">GST %</label>
                  <select
                    value={invForm.gstRate}
                    onChange={(e) => setInvForm({ ...invForm, gstRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-mono"
                  >
                    <option value={18}>18%</option>
                    <option value={12}>12%</option>
                    <option value={28}>28%</option>
                  </select>
                </div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-mono flex justify-between">
                <span>Total incl. CGST + SGST:</span>
                <strong>
                  {formatINR(Math.round(invForm.taxableAmount * (1 + invForm.gstRate / 100)))}
                </strong>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewInvoiceModal(false)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg"
              >
                Issue GST Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Create Non-GST Estimate */}
      {showNewEstModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createEstimate(estForm);
              setShowNewEstModal(false);
              setSubTab('estimates');
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">Create Non-GST Estimate</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Customer</label>
                <select
                  value={estForm.customerId}
                  onChange={(e) => setEstForm({ ...estForm, customerId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {state.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Scope Description</label>
                <input
                  required
                  value={estForm.description}
                  onChange={(e) => setEstForm({ ...estForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Material Charges</label>
                  <input
                    type="number"
                    value={estForm.materialCharges}
                    onChange={(e) =>
                      setEstForm({ ...estForm, materialCharges: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Labour Charges</label>
                  <input
                    type="number"
                    value={estForm.labourCharges}
                    onChange={(e) =>
                      setEstForm({ ...estForm, labourCharges: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewEstModal(false)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg"
              >
                Create Estimate
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Record Manual Office Expense or Receipt */}
      {showLedgerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleManualTxnSubmit}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Record Office Expense or Income Entry
            </h3>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Entry Type</label>
                  <select
                    value={txnForm.type}
                    onChange={(e) =>
                      setTxnForm({ ...txnForm, type: e.target.value as 'Income' | 'Expense' })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Expense">Expense (Outflow)</option>
                    <option value="Income">Income (Inflow)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Category</label>
                  <select
                    value={txnForm.category}
                    onChange={(e) => setTxnForm({ ...txnForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option>Office Rent & Utilities</option>
                    <option>Technician Salary & Allowance</option>
                    <option>Service Vehicle Fuel</option>
                    <option>Tools & Safety Gear</option>
                    <option>AMC Retainer Receipt</option>
                    <option>Scrap / Salvage Income</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Description</label>
                <input
                  required
                  value={txnForm.description}
                  onChange={(e) => setTxnForm({ ...txnForm, description: e.target.value })}
                  placeholder="e.g. Monthly Vadapalani workshop rent / fuel allowance"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Amount (INR)</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={txnForm.amount}
                    onChange={(e) => setTxnForm({ ...txnForm, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Mode</label>
                  <select
                    value={txnForm.mode}
                    onChange={(e) => setTxnForm({ ...txnForm, mode: e.target.value as PaymentMode })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Party / Payee</label>
                  <input
                    value={txnForm.relatedParty}
                    onChange={(e) => setTxnForm({ ...txnForm, relatedParty: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Reference No.</label>
                  <input
                    value={txnForm.reference}
                    onChange={(e) => setTxnForm({ ...txnForm, reference: e.target.value })}
                    placeholder="UTR / Voucher #"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLedgerModal(false)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg"
              >
                Post to General Ledger
              </button>
            </div>
          </form>
        </div>
      )}

      <InvoicePreviewModal
        invoice={previewInvoice}
        estimate={previewEstimate}
        onClose={() => {
          setPreviewInvoice(null);
          setPreviewEstimate(null);
        }}
        onShare={(ch, docType, recipientDetail) => {
          const targetId = previewInvoice?.id || previewEstimate?.id;
          if (targetId) shareInvoiceNotification(targetId, ch, docType, recipientDetail);
        }}
      />
    </div>
  );
};
