import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  FileText,
  Mail,
  MessageSquare,
  Printer,
  Send,
  X,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { COMPANY_INFO } from '../../data/seedData';
import { Customer, GstInvoice, QuotationEstimate } from '../../types/system';
import { formatINR } from './StatusText';

export type BillShareChannel = 'WhatsApp' | 'SMS' | 'Email' | 'Text Copy';

interface InvoicePreviewModalProps {
  invoice?: GstInvoice | null;
  estimate?: QuotationEstimate | null;
  onClose: () => void;
  onShare?: (
    channel: BillShareChannel,
    docType: 'invoice' | 'estimate',
    recipientDetail?: string
  ) => void;
}

function normalizeWaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

function formatBillAsPlainText(params: {
  invoice?: GstInvoice | null;
  estimate?: QuotationEstimate | null;
  customer?: Customer;
  compact?: boolean;
}): string {
  const { invoice, estimate, customer, compact = false } = params;

  if (invoice) {
    const siteLine = invoice.siteName ? `\nSite / Building: ${invoice.siteName}` : '';
    const custCompany =
      customer?.companyName && customer.companyName !== invoice.customerName
        ? ` (${customer.companyName})`
        : '';

    if (compact) {
      return [
        `${COMPANY_INFO.shortName} - GST Bill ${invoice.id} (${invoice.invoiceDate})`,
        `Customer: ${invoice.customerName}${invoice.siteName ? ` · ${invoice.siteName}` : ''}`,
        `Work: ${invoice.serviceDescription}`,
        `Taxable: ${formatINR(invoice.taxableAmount)} + GST (${invoice.gstRate}%): ${formatINR(invoice.cgst + invoice.sgst)}`,
        `Total: ${formatINR(invoice.totalAmount)} | Paid: ${formatINR(invoice.amountReceived)} | Balance Due: ${formatINR(invoice.balanceAmount)}`,
        `Terms: ${invoice.paymentTerms}. Contact: ${COMPANY_INFO.phone}`,
      ].join('\n');
    }

    return [
      `*${COMPANY_INFO.name}*`,
      `GSTIN: ${COMPANY_INFO.gstin} | Ph: ${COMPANY_INFO.phone}`,
      `--------------------------------`,
      `GST TAX INVOICE: ${invoice.id}`,
      `Date: ${invoice.invoiceDate} | Terms: ${invoice.paymentTerms}`,
      `Billed To: ${invoice.customerName}${custCompany}${siteLine}`,
      invoice.customerGstin ? `Customer GSTIN: ${invoice.customerGstin}` : '',
      invoice.serviceJobId ? `Service Job: ${invoice.serviceJobId}` : '',
      ``,
      `Work / Service Description (HSN/SAC ${invoice.hsnSac}):`,
      `${invoice.serviceDescription}`,
      ``,
      `Taxable Amount: ${formatINR(invoice.taxableAmount)}`,
      `CGST (${invoice.gstRate / 2}%): ${formatINR(invoice.cgst)}`,
      `SGST (${invoice.gstRate / 2}%): ${formatINR(invoice.sgst)}`,
      `Total Invoice Amount: ${formatINR(invoice.totalAmount)}`,
      `Amount Received: ${formatINR(invoice.amountReceived)}`,
      `Balance Receivable: ${formatINR(invoice.balanceAmount)}`,
      `Status: ${invoice.status} · Terms: ${invoice.paymentTerms}`,
      `--------------------------------`,
      `Thank you for your business.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (estimate) {
    const siteLine = estimate.projectOrSite ? `\nProject / Site: ${estimate.projectOrSite}` : '';
    if (compact) {
      return [
        `${COMPANY_INFO.shortName} - Estimate ${estimate.id} (${estimate.issueDate})`,
        `For: ${estimate.customerName}${estimate.projectOrSite ? ` · ${estimate.projectOrSite}` : ''}`,
        `Scope: ${estimate.description}`,
        `Material: ${formatINR(estimate.materialCharges)} | Labour: ${formatINR(estimate.labourCharges)} | Extra: ${formatINR(estimate.additionalCharges)}`,
        `Total Estimate: ${formatINR(estimate.totalAmount)} (Valid till ${estimate.validityDate})`,
      ].join('\n');
    }

    return [
      `*${COMPANY_INFO.name}*`,
      `Ph: ${COMPANY_INFO.phone} | Email: ${COMPANY_INFO.email}`,
      `--------------------------------`,
      `ESTIMATE / QUOTATION: ${estimate.id}`,
      `Date: ${estimate.issueDate} | Valid Until: ${estimate.validityDate}`,
      `Prepared For: ${estimate.customerName}${siteLine}`,
      ``,
      `Scope of Work:`,
      `${estimate.description}`,
      ``,
      `Material Charges: ${formatINR(estimate.materialCharges)}`,
      `Labour & Installation: ${formatINR(estimate.labourCharges)}`,
      `Additional / Transport: ${formatINR(estimate.additionalCharges)}`,
      estimate.discount > 0 ? `Approved Discount: -${formatINR(estimate.discount)}` : '',
      `Total Estimate: ${formatINR(estimate.totalAmount)}`,
      `Status: ${estimate.status}`,
      `Note: Non-tax quotation document only.`,
      `--------------------------------`,
      `Contact ${COMPANY_INFO.phone} to confirm work order.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return '';
}

export const InvoicePreviewModal: React.FC<InvoicePreviewModalProps> = ({
  invoice,
  estimate,
  onClose,
  onShare,
}) => {
  const { state, shareInvoiceNotification } = useSystem();
  const isOpen = Boolean(invoice || estimate);
  const isEstimate = Boolean(estimate && !invoice);
  const docType: 'invoice' | 'estimate' = isEstimate ? 'estimate' : 'invoice';
  const docId = isEstimate ? estimate?.id || '' : invoice?.id || '';

  const customer = useMemo(() => {
    const custId = invoice?.customerId || estimate?.customerId;
    if (!custId) return undefined;
    return state.customers.find((c) => c.id === custId);
  }, [state.customers, invoice, estimate]);

  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [compactTextMode, setCompactTextMode] = useState(false);
  const [showTextPreview, setShowTextPreview] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [customMessage, setCustomMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setRecipientPhone(customer?.whatsapp || customer?.mobile || '');
    setRecipientEmail(customer?.email || '');
    setCopiedText(false);
    setShowTextPreview(false);
  }, [isOpen, docId, customer]);

  const generatedPlainText = useMemo(
    () =>
      formatBillAsPlainText({
        invoice,
        estimate,
        customer,
        compact: compactTextMode,
      }),
    [invoice, estimate, customer, compactTextMode]
  );

  useEffect(() => {
    setCustomMessage(generatedPlainText);
  }, [generatedPlainText]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('has-bill-modal');
    return () => {
      document.body.classList.remove('has-bill-modal');
    };
  }, [isOpen]);

  if (!invoice && !estimate) return null;

  const activeMessage = customMessage || generatedPlainText;
  const waDigits = normalizeWaPhone(recipientPhone);
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(activeMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(activeMessage)}`;

  const smsDigits = recipientPhone.replace(/[^\d+]/g, '');
  const smsHref = `sms:${smsDigits}?body=${encodeURIComponent(activeMessage)}`;

  const emailSubject = isEstimate
    ? `Estimate ${estimate!.id} - ${COMPANY_INFO.shortName}`
    : `GST Tax Invoice ${invoice!.id} - ${COMPANY_INFO.shortName}`;
  const mailtoHref = `mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${encodeURIComponent(
    emailSubject
  )}&body=${encodeURIComponent(activeMessage)}`;

  const logShare = (channel: BillShareChannel, recipientDetail?: string) => {
    if (onShare) {
      onShare(channel, docType, recipientDetail);
    } else if (docId) {
      shareInvoiceNotification(docId, channel, docType, recipientDetail);
    }
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(activeMessage);
    } catch {
      // Fallback ignored if clipboard blocked in restricted iframe
    }
    setCopiedText(true);
    logShare('Text Copy', recipientPhone || undefined);
    setTimeout(() => setCopiedText(false), 2200);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const modalNode = (
    <div className="invoice-print-root fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="invoice-print-card bg-white border border-slate-200 rounded-xl w-full max-w-3xl overflow-hidden shadow-xl my-auto">
        {/* Top Header + Print / PDF Action */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {isEstimate ? `Estimate Document · ${estimate!.id}` : `GST Tax Invoice · ${invoice!.id}`}
            </h3>
            <p className="text-xs text-slate-500">
              {isEstimate
                ? 'Share via WhatsApp, Email, Normal Text or Save PDF for Printer'
                : 'Compliant GST Invoice · Share via WhatsApp, Email, Normal Text or Print PDF'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-brand rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg border border-transparent hover:border-slate-200"
              aria-label="Close document preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multi-Channel Bill Delivery Toolbar */}
        <div className="no-print px-5 py-3 border-b border-slate-200 bg-white space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 whitespace-nowrap w-24">Mobile / WA:</span>
              <input
                type="text"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="+91 98400 XXXXX"
                className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg font-mono text-xs text-slate-800 focus:outline-none focus:border-slate-400"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 whitespace-nowrap w-20 sm:w-16">Email ID:</span>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="customer@example.com"
                className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logShare('WhatsApp', recipientPhone || undefined)}
              className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp Client</span>
            </a>

            <a
              href={smsHref}
              onClick={() => logShare('SMS', recipientPhone || undefined)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Normal Text / SMS</span>
            </a>

            <a
              href={mailtoHref}
              onClick={() => logShare('Email', recipientEmail || undefined)}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Send Email</span>
            </a>

            <button
              type="button"
              onClick={handleCopyPlainText}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {copiedText ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-700">Copied Text</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Normal Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowTextPreview((v) => !v)}
              className="ml-auto px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg inline-flex items-center gap-1 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showTextPreview ? 'Hide Text Preview' : 'Edit / View Text'}</span>
            </button>
          </div>

          {showTextPreview && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-slate-700">
                  Plain Text Message (used for WhatsApp, SMS & Email body)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCompactTextMode(false)}
                    className={`px-2 py-0.5 rounded border ${
                      !compactTextMode
                        ? 'bg-white border-slate-300 text-slate-900 font-medium'
                        : 'border-transparent text-slate-500'
                    }`}
                  >
                    Detailed Bill
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompactTextMode(true)}
                    className={`px-2 py-0.5 rounded border ${
                      compactTextMode
                        ? 'bg-white border-slate-300 text-slate-900 font-medium'
                        : 'border-transparent text-slate-500'
                    }`}
                  >
                    Short SMS
                  </button>
                </div>
              </div>
              <textarea
                rows={7}
                value={activeMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-200 rounded-lg font-mono text-[11px] text-slate-800 leading-relaxed focus:outline-none focus:border-slate-400"
              />
            </div>
          )}
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-900 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-slate-200 pb-6">
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">{COMPANY_INFO.name}</p>
              <p className="text-xs text-slate-600 mt-1 max-w-sm">{COMPANY_INFO.address}</p>
              <p className="text-xs text-slate-600 mt-1 font-mono">
                GSTIN: {COMPANY_INFO.gstin} · {COMPANY_INFO.phone}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{COMPANY_INFO.email}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                {isEstimate ? 'ESTIMATE / QUOTATION' : 'TAX INVOICE'}
              </p>
              <p className="text-lg font-mono font-semibold text-slate-900 mt-1">
                {isEstimate ? estimate!.id : invoice!.id}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono">
                Date: {isEstimate ? estimate!.issueDate : invoice!.invoiceDate}
              </p>
              {isEstimate ? (
                <p className="text-xs text-slate-500 font-mono">
                  Valid Until: {estimate!.validityDate}
                </p>
              ) : (
                <p className="text-xs text-slate-500 font-mono">Terms: {invoice!.paymentTerms}</p>
              )}
            </div>
          </div>

          {invoice ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Billed To {customer ? `(${customer.customerType})` : ''}
                  </p>
                  <p className="font-semibold text-slate-900 mt-1">{invoice.customerName}</p>
                  {customer?.companyName && customer.companyName !== invoice.customerName && (
                    <p className="text-xs font-medium text-slate-700 mt-0.5">
                      {customer.companyName}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 mt-0.5">{invoice.customerAddress}</p>
                  {(customer?.mobile || customer?.email) && (
                    <p className="text-xs text-slate-500 mt-1 font-mono">
                      {[customer?.mobile, customer?.email].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {invoice.customerGstin && (
                    <p className="text-xs font-mono text-slate-700 mt-1">
                      Customer GSTIN: {invoice.customerGstin}
                    </p>
                  )}
                </div>
                <div className="sm:text-right">
                  <p className="text-xs font-medium text-slate-500">Reference & Terms</p>
                  {invoice.siteName && (
                    <p className="text-xs text-slate-700 mt-1">
                      Site / Building: {invoice.siteName}
                    </p>
                  )}
                  {invoice.serviceJobId && (
                    <p className="text-xs font-mono text-slate-700 mt-0.5">
                      Service Job: {invoice.serviceJobId}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 mt-0.5">Terms: {invoice.paymentTerms}</p>
                  <p className="text-xs text-slate-600 mt-0.5">Status: {invoice.status}</p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Service / Work Description</th>
                      <th className="py-2.5 px-4 font-medium font-mono">HSN / SAC</th>
                      <th className="py-2.5 px-4 font-medium text-right">Taxable Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-3.5 px-4 text-slate-800">{invoice.serviceDescription}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">{invoice.hsnSac}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                        {formatINR(invoice.taxableAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Taxable Amount</span>
                    <span className="font-mono tabular-nums">{formatINR(invoice.taxableAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST ({invoice.gstRate / 2}%)</span>
                    <span className="font-mono tabular-nums">{formatINR(invoice.cgst)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST ({invoice.gstRate / 2}%)</span>
                    <span className="font-mono tabular-nums">{formatINR(invoice.sgst)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-sm text-slate-900 pt-2 border-t border-slate-200">
                    <span>Total Invoice Amount</span>
                    <span className="font-mono tabular-nums">{formatINR(invoice.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Amount Received</span>
                    <span className="font-mono tabular-nums">{formatINR(invoice.amountReceived)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-900 pt-1 border-t border-slate-100">
                    <span>Balance Receivable</span>
                    <span className="font-mono tabular-nums">{formatINR(invoice.balanceAmount)}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            estimate && (
              <>
                <div className="text-sm">
                  <p className="text-xs font-medium text-slate-500">
                    Prepared For {customer ? `(${customer.customerType})` : ''}
                  </p>
                  <p className="font-semibold text-slate-900 mt-1">{estimate.customerName}</p>
                  {estimate.projectOrSite && (
                    <p className="text-xs text-slate-600 mt-0.5">{estimate.projectOrSite}</p>
                  )}
                  {(customer?.mobile || customer?.email) && (
                    <p className="text-xs text-slate-500 mt-1 font-mono">
                      {[customer?.mobile, customer?.email].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-4 font-medium">Component</th>
                        <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-3 px-4 text-slate-800">{estimate.description}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                          Scope
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 text-slate-700">Material Charges</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {formatINR(estimate.materialCharges)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 text-slate-700">Labour & Installation Charges</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {formatINR(estimate.labourCharges)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 text-slate-700">Additional / Transport Charges</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {formatINR(estimate.additionalCharges)}
                        </td>
                      </tr>
                      {estimate.discount > 0 && (
                        <tr>
                          <td className="py-2.5 px-4 text-emerald-700">Approved Discount</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700">
                            -{formatINR(estimate.discount)}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="text-xs text-slate-500">
                    Note: This is an ESTIMATE only and not a GST Tax Invoice.
                  </span>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 mr-3">Total Estimate</span>
                    <span className="text-base font-mono font-bold tabular-nums text-slate-900">
                      {formatINR(estimate.totalAmount)}
                    </span>
                  </div>
                </div>
              </>
            )
          )}

          <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>System Generated Document · {COMPANY_INFO.shortName}</span>
            <span className="font-medium text-slate-700">Authorized Signatory</span>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};
