import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Download,
  Share2,
  Receipt,
  Edit,
  Copy,
  Trash2,
  Calendar,
  Building,
  User,
  Phone,
  Mail,
  FolderKanban,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  CreditCard,
  IndianRupee,
  ExternalLink,
  PlusCircle,
  FileSpreadsheet,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { CrmInvoice, CrmInvoiceStatus, CrmPayment } from '../../../../types/crm';
import {
  updateInvoiceStatusWithCloud,
  duplicateInvoiceWithCloud,
  deleteStoredInvoice,
  deleteInvoiceWithCloud,
  getStoredPayments,
  getStoredSettings,
  normalizePhoneNumber
} from '../../../../services/crmStorageService';
import { printDocument } from '../../../../utils/printDocument';
import { InvoiceStatusBadge, InvoiceDueBadge } from './InvoiceStatusBadge';

interface InvoicePreviewDrawerProps {
  invoice: CrmInvoice | null;
  isOpen: boolean;
  onClose: () => void;
  onEditInvoice?: (invoice: CrmInvoice) => void;
  onDuplicateInvoice?: (invoice: CrmInvoice) => void;
  onRecordPayment?: (invoice: CrmInvoice) => void;
  onStatusChanged?: (invoice: CrmInvoice) => void;
  onNavigateToQuotation?: (quotationId: string) => void;
}

export const InvoicePreviewDrawer: React.FC<InvoicePreviewDrawerProps> = ({
  invoice,
  isOpen,
  onClose,
  onEditInvoice,
  onDuplicateInvoice,
  onRecordPayment,
  onStatusChanged,
  onNavigateToQuotation
}) => {
  if (!isOpen || !invoice) return null;

  const [currentInv, setCurrentInv] = useState<CrmInvoice>(invoice);
  const [invoicePayments, setInvoicePayments] = useState<CrmPayment[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const settings = getStoredSettings();

  useEffect(() => {
    setCurrentInv(invoice);
    const allPayments = getStoredPayments();
    const related = allPayments.filter((p) => p.invoiceId === invoice.id);
    setInvoicePayments(related);
    setErrorMessage(null);
  }, [invoice]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handlePrint = async () => {
    await printDocument(
      'invoice-printable-document',
      `Invoice-${currentInv.invoiceNumber}-Rohitwork-Creative-Studio`,
      { action: 'print' }
    );
  };

  const handleDownloadPdf = async () => {
    await printDocument(
      'invoice-printable-document',
      `Invoice-${currentInv.invoiceNumber}-Rohitwork-Creative-Studio`,
      { action: 'pdf' }
    );
  };

  const handleStatusUpdate = async (status: CrmInvoiceStatus) => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const res = await updateInvoiceStatusWithCloud(currentInv.id, status);
      if (!res.success) {
        setErrorMessage(res.error || 'Failed to update invoice status.');
        return;
      }
      if (res.invoice) {
        setCurrentInv(res.invoice);
        if (onStatusChanged) onStatusChanged(res.invoice);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDuplicate = async () => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const res = await duplicateInvoiceWithCloud(currentInv.id);
      if (!res.success) {
        setErrorMessage(res.error || 'Failed to duplicate invoice.');
        return;
      }
      if (res.invoice) {
        alert(`Invoice duplicated as ${res.invoice.invoiceNumber}`);
        if (onDuplicateInvoice) onDuplicateInvoice(res.invoice);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    const paymentWarning = currentInv.amountPaid > 0
      ? ` Warning: This invoice has ₹${currentInv.amountPaid.toLocaleString('en-IN')} in recorded payments which will be unlinked.`
      : '';
    const confirmDel = window.confirm(
      `Are you sure you want to delete invoice ${currentInv.invoiceNumber}?${paymentWarning}`
    );
    if (!confirmDel) return;

    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const res = await deleteInvoiceWithCloud(currentInv.id);
      if (!res.success) {
        setErrorMessage(res.error || 'Failed to delete invoice record.');
        return;
      }
      onClose();
      if (onStatusChanged) onStatusChanged({ ...currentInv, status: 'cancelled' });
    } finally {
      setIsProcessing(false);
    }
  };

  // Determine verified bank & UPI remittance coordinates
  const verifiedBankDetails = (
    currentInv.bankDetails &&
    Boolean(currentInv.bankDetails.bankName?.trim()) &&
    Boolean(currentInv.bankDetails.accountNumber?.trim())
  ) ? currentInv.bankDetails : (
    (settings.isPaymentDetailsVerified && settings.bankDetails?.bankName?.trim() && settings.bankDetails?.accountNumber?.trim()) ? {
      bankName: settings.bankDetails.bankName.trim(),
      accountHolder: settings.bankDetails.accountName?.trim() || settings.ownerName || 'Rohit Verma',
      accountNumber: settings.bankDetails.accountNumber.trim(),
      ifsc: settings.bankDetails.ifsc?.trim() || '',
      upiId: settings.upiId?.trim() || ''
    } : null
  );

  // Build pre-filled WhatsApp billing message
  const digits = normalizePhoneNumber(currentInv.clientPhone || '');
  const paymentTransferSnippet = verifiedBankDetails
    ? `*Payment Transfer Details:*\n` +
      (verifiedBankDetails.upiId ? `UPI ID: ${verifiedBankDetails.upiId}\n` : '') +
      `Bank: ${verifiedBankDetails.bankName} | A/C: ${verifiedBankDetails.accountNumber} | IFSC: ${verifiedBankDetails.ifsc}\n\n` +
      `Kindly share the transaction UTR once the transfer is initiated. Thank you!\n`
    : `For payment coordinates or invoice queries, please reply directly or email ${settings.ownerEmail || 'workall724038@gmail.com'}.\n\n`;

  const whatsAppShareText = encodeURIComponent(
    `*Rohitwork Creative Studio — Commercial Invoice*\n` +
      `Invoice Ref: *${currentInv.invoiceNumber}*\n` +
      `Client: ${currentInv.clientName}\n` +
      `Project / Scope: ${currentInv.projectTitle || 'Creative Production'}\n` +
      `Total Invoice Amount: ₹${currentInv.total.toLocaleString('en-IN')}\n` +
      `Amount Received: ₹${currentInv.amountPaid.toLocaleString('en-IN')}\n` +
      `*Balance Outstanding: ₹${currentInv.balanceDue.toLocaleString('en-IN')}*\n` +
      `Due Date: ${new Date(currentInv.dueDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}\n` +
      `Official Portal: https://rohitwork.in\n\n` +
      paymentTransferSnippet +
      `Rohit Verma | Rohitwork Creative Studio`
  );

  const whatsAppDirectUrl = digits ? `https://wa.me/91${digits}?text=${whatsAppShareText}` : null;
  const whatsAppAgencyUrl = `https://wa.me/message/H4JLHPJ3NNGOK1?text=${whatsAppShareText}`;

  return (
    <>
      {/* Print Specific CSS */}
      <style>{`
        @media print {
          .no-print, .print\\:hidden {
            display: none !important;
          }
          body {
            background: white !important;
            color: black !important;
          }
          .fixed.inset-0 {
            position: static !important;
            overflow: visible !important;
            background: transparent !important;
            backdrop-filter: none !important;
            height: auto !important;
            width: 100% !important;
          }
          div[role="dialog"] {
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
            transform: none !important;
            background: white !important;
          }
          .overflow-y-auto {
            overflow: visible !important;
            height: auto !important;
            padding: 0 !important;
          }
          #invoice-printable-document {
            display: block !important;
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 auto !important;
            padding: 12mm !important;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
          }
        }
      `}</style>

      <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm flex justify-end">
        <div
          className="w-full max-w-4xl bg-slate-100 dark:bg-slate-950 h-full shadow-2xl border-l border-[#E6E8EF] dark:border-[#232732] flex flex-col overflow-hidden animate-in slide-in-from-right duration-200"
          role="dialog"
        >
          {/* Top Control Bar (Screen Only) */}
          <div className="p-4 px-6 border-b border-[#E6E8EF] dark:border-[#232732] bg-white dark:bg-[#161920] flex items-center justify-between gap-4 no-print print:hidden">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-bold text-slate-800 dark:text-slate-100 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {currentInv.invoiceNumber}
              </span>
              <InvoiceStatusBadge status={currentInv.status} size="md" />
              <InvoiceDueBadge dueDate={currentInv.dueDate} status={currentInv.status} />
            </div>

            <div className="flex items-center gap-2">
              {/* Record Payment Button */}
              {currentInv.balanceDue > 0 && onRecordPayment && (
                <button
                  type="button"
                  onClick={() => onRecordPayment(currentInv)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
                  title="Record client payment for this invoice"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Record Payment</span>
                </button>
              )}

              {/* WhatsApp Share */}
              {whatsAppDirectUrl ? (
                <a
                  href={whatsAppDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold transition"
                  title="Share Invoice on WhatsApp to Client"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">WhatsApp</span>
                </a>
              ) : (
                <a
                  href={whatsAppAgencyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold transition"
                  title="Share via Agency WhatsApp"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Agency WA</span>
                </a>
              )}

              {/* Print Document */}
              <button
                type="button"
                onClick={handlePrint}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0136C9] dark:bg-[#246BFD] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] text-white rounded-xl text-xs font-semibold shadow-sm transition"
                title="Print invoice document"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>

              {/* Download / Save PDF */}
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl text-xs font-semibold shadow-sm transition"
                title="Save Invoice as PDF (Select 'Save as PDF' destination)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Save PDF</span>
              </button>

              {/* Status Switcher Dropdown */}
              <select
                value={currentInv.status}
                disabled={isProcessing}
                onChange={(e) => handleStatusUpdate(e.target.value as CrmInvoiceStatus)}
                className="text-xs px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-[#0136C9]/25 dark:focus:ring-[#246BFD]/30"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="partially_paid">Partially Paid</option>
                <option value="paid">Paid in Full</option>
                <option value="overdue">Overdue</option>
                <option value="cancelled">Cancelled</option>
              </select>

              {/* Edit */}
              {onEditInvoice && (
                <button
                  type="button"
                  onClick={() => onEditInvoice(currentInv)}
                  title="Edit Invoice"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#0136C9] dark:text-[#60A5FA] hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}

              {/* Duplicate */}
              <button
                type="button"
                onClick={handleDuplicate}
                disabled={isProcessing}
                title="Duplicate Invoice"
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0136C9] dark:text-[#60A5FA] hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <Copy className="w-4 h-4" />
              </button>

              {/* Delete */}
              <button
                type="button"
                onClick={handleDelete}
                disabled={isProcessing}
                title="Delete Invoice"
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition ml-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Error Alert Banner */}
          {errorMessage && (
            <div className="bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-800/60 p-3 px-6 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between no-print print:hidden">
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-rose-600 hover:text-rose-800 text-xs font-bold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Document Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8">
            {/* The A4-like Printable Paper Card */}
            <div
              id="invoice-printable-document"
              className="max-w-3xl mx-auto bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200 p-8 sm:p-12 transition-all"
            >
              {/* Agency Branded Header */}
              <div className="flex flex-col sm:row justify-between items-start gap-6 border-b border-slate-200 pb-8">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 text-white flex items-center justify-center font-black tracking-wider text-sm shadow-md">
                      RW
                    </div>
                    <div>
                      <h1 className="text-xl font-black text-slate-950 tracking-tight leading-none uppercase">
                        ROHITWORK
                      </h1>
                      <p className="text-[11px] font-semibold text-[#0136C9] dark:text-[#60A5FA] uppercase tracking-widest mt-0.5">
                        Creative Studio
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 max-w-sm leading-relaxed">
                    Commercial Post-Production, Cinematic Video Editing, 3D CAD Modeling & Custom SaaS Engineering.
                  </p>
                  <div className="mt-3 text-xs text-slate-500 space-y-0.5">
                    <p>
                      <strong>Email:</strong> {settings.ownerEmail || 'workall724038@gmail.com'}
                    </p>
                    <p>
                      <strong>Website:</strong> {settings.websiteUrl ? settings.websiteUrl.replace(/^https?:\/\//, '') : 'rohitwork.in'}
                    </p>
                    <p>
                      <strong>Phone:</strong> {settings.phone || '+91 7732869027'}
                    </p>
                    {Boolean(settings.isAddressVerified && settings.address?.trim()) && (
                      <p>
                        <strong>Studio:</strong> {settings.address.trim()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200 mb-2">
                    {currentInv.isGstEnabled ? 'Official Tax Invoice' : 'Commercial Invoice'}
                  </span>
                  <div className="font-mono text-2xl font-black text-slate-950 tracking-tight">
                    {currentInv.invoiceNumber}
                  </div>
                  <div className="mt-3 text-xs text-slate-600 space-y-1">
                    <div>
                      <span className="text-slate-400">Date of Issue: </span>
                      <span className="font-medium">
                        {new Date(currentInv.issueDate).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Due Date: </span>
                      <span className="font-semibold text-slate-900">
                        {new Date(currentInv.dueDate).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    {currentInv.quotationNumber && (
                      <div className="flex items-center sm:justify-end gap-1 text-[11px] text-[#0136C9] dark:text-[#60A5FA]">
                        <FileSpreadsheet className="w-3 h-3" />
                        <span>Proposal Ref: {currentInv.quotationNumber}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Client & Project Meta Block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-8 p-5 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Billed Exclusively To:
                  </span>
                  <div className="text-base font-bold text-slate-950">
                    {currentInv.clientName}
                  </div>
                  {currentInv.clientCompany && (
                    <div className="text-xs font-semibold text-slate-700 mt-0.5">
                      {currentInv.clientCompany}
                    </div>
                  )}
                  <div className="text-xs text-slate-600 mt-2 space-y-0.5">
                    {currentInv.clientEmail && !currentInv.clientEmail.includes('@client.rohitwork.in') && (
                      <p className="flex items-center gap-1.5">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{currentInv.clientEmail}</span>
                      </p>
                    )}
                    {currentInv.clientPhone && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{currentInv.clientPhone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Project Deliverable & Terms:
                  </span>
                  <div className="text-base font-bold text-indigo-950">
                    {currentInv.projectTitle || 'Creative Media & Tech Production'}
                  </div>
                  <div className="mt-2 text-xs text-slate-600">
                    <p>
                      <strong>Terms:</strong> {currentInv.paymentTerms || 'Net 15 Days from Invoice Date'}
                    </p>
                    <p className="text-slate-400 mt-0.5">
                      Work completed according to agreed scope specifications.
                    </p>
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="mb-8">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Service Deliverables & Commercial Breakdown
                </h3>
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">#</th>
                        <th className="py-2.5 px-3">Description & Scope Item</th>
                        <th className="py-2.5 px-3 w-16 text-center">Qty</th>
                        <th className="py-2.5 px-3 w-28 text-right">Unit Rate (₹)</th>
                        <th className="py-2.5 px-3 w-32 text-right">Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {currentInv.items && currentInv.items.length > 0 ? (
                        currentInv.items.map((item, index) => (
                          <tr key={item.id || index} className="hover:bg-slate-50/50">
                            <td className="py-3 px-3 text-center text-slate-400 font-medium">
                              {index + 1}
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-semibold text-slate-900 block">
                                {item.description}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center font-medium">
                              {item.quantity}
                            </td>
                            <td className="py-3 px-3 text-right font-mono">
                              ₹{item.unitPrice.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                              ₹{item.amount.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-slate-400 italic">
                            No service items recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Financial Calculation Box */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8">
                {/* Bank Transfer & UPI Details (Rendered ONLY if verified) */}
                {verifiedBankDetails ? (
                  <div className="w-full sm:max-w-xs p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1.5">
                    <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                      Bank & Digital Payment Remittance
                    </h4>
                    <p>
                      <strong>Bank Name:</strong> {verifiedBankDetails.bankName}
                    </p>
                    <p>
                      <strong>Account Holder:</strong> {verifiedBankDetails.accountHolder}
                    </p>
                    <p>
                      <strong>Account Number:</strong>{' '}
                      <span className="font-mono">{verifiedBankDetails.accountNumber}</span>
                    </p>
                    {verifiedBankDetails.ifsc && (
                      <p>
                        <strong>IFSC Code:</strong>{' '}
                        <span className="font-mono">{verifiedBankDetails.ifsc}</span>
                      </p>
                    )}
                    {verifiedBankDetails.upiId && (
                      <p className="pt-1 border-t border-slate-200">
                        <strong>UPI Payment ID:</strong>{' '}
                        <span className="font-mono text-indigo-700 font-bold">
                          {verifiedBankDetails.upiId}
                        </span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="w-full sm:max-w-xs p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1.5">
                    <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                      Payment Instructions
                    </h4>
                    <p className="text-slate-600 leading-relaxed text-[11px]">
                      Payment coordinates will be provided upon scope and milestone confirmation. For electronic bank transfer or UPI details, please contact:
                    </p>
                    <p className="font-semibold text-slate-900 pt-1">
                      {settings.ownerEmail || 'workall724038@gmail.com'}
                    </p>
                    <p className="text-slate-600">
                      {settings.phone || '+91 7732869027'}
                    </p>
                  </div>
                )}

                {/* Totals Summary */}
                <div className="w-full sm:w-80 p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Deliverables Subtotal:</span>
                    <span className="font-mono font-semibold">
                      ₹{currentInv.subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {currentInv.discountAmount && currentInv.discountAmount > 0 ? (
                    <div className="flex justify-between items-center text-emerald-600">
                      <span>Discount ({currentInv.discountPercentage}%):</span>
                      <span className="font-mono font-semibold">
                        - ₹{currentInv.discountAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ) : null}

                  {currentInv.additionalCharges && currentInv.additionalCharges > 0 ? (
                    <div className="flex justify-between items-center text-slate-600">
                      <span>
                        Additional Charges
                        {currentInv.additionalChargesDescription
                          ? ` (${currentInv.additionalChargesDescription})`
                          : ''}
                        :
                      </span>
                      <span className="font-mono font-semibold">
                        + ₹{currentInv.additionalCharges.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex justify-between items-center text-slate-600">
                    <span>
                      {currentInv.isGstEnabled
                        ? `Goods & Services Tax (GST ${currentInv.taxPercentage || 18}%):`
                        : 'GST / Taxes (Non-GST):'}
                    </span>
                    <span className="font-mono font-semibold">
                      {currentInv.isGstEnabled && currentInv.taxAmount
                        ? `₹${currentInv.taxAmount.toLocaleString('en-IN')}`
                        : '₹0.00'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                    <span className="text-sm font-extrabold text-slate-900">
                      Grand Total (INR):
                    </span>
                    <span className="text-lg font-black font-mono text-indigo-700">
                      ₹{currentInv.total.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-emerald-700 font-semibold pt-1">
                    <span>Total Amount Paid:</span>
                    <span className="font-mono">
                      ₹{currentInv.amountPaid.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-dashed border-slate-200 flex justify-between items-center bg-indigo-50/70 p-2 rounded-lg text-indigo-950">
                    <span className="font-bold">Balance Due:</span>
                    <span className="font-mono font-black text-sm">
                      ₹{currentInv.balanceDue.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment History Table (If Payments Exist) */}
              {invoicePayments.length > 0 && (
                <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Recorded Payment Transactions ({invoicePayments.length})</span>
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="text-slate-500 font-semibold border-b border-slate-200">
                          <th className="py-1 px-2">Date</th>
                          <th className="py-1 px-2">Ref / UTR</th>
                          <th className="py-1 px-2">Method</th>
                          <th className="py-1 px-2 text-right">Amount (₹)</th>
                          <th className="py-1 px-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoicePayments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2 px-2 text-slate-600 font-medium">
                              {new Date(p.paymentDate).toLocaleDateString('en-IN')}
                            </td>
                            <td className="py-2 px-2 font-mono text-slate-800">
                              {p.transactionRef || 'N/A'}
                            </td>
                            <td className="py-2 px-2 uppercase text-slate-600 font-semibold">
                              {p.paymentMethod}
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold text-emerald-700">
                              +₹{p.amount.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                {p.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Notes & Terms */}
              {currentInv.notes && (
                <div className="mb-8">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Commercial Terms & Notes
                  </h3>
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {currentInv.notes}
                  </div>
                </div>
              )}

              {/* Formal Authorization Sign-off Section */}
              <div className="pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
                    Authorized Signatory:
                  </div>
                  <div className="space-y-1">
                    <div className="font-serif italic text-lg text-slate-900">
                      Rohit Verma
                    </div>
                    <div className="text-xs font-bold text-slate-900">
                      Rohit Verma
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Founder & Creative Director | Rohitwork Creative Studio
                    </div>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
                    Client Acknowledgment:
                  </div>
                  <div className="space-y-1">
                    <div className="h-6 border-b border-dashed border-slate-300 w-48 sm:ml-auto"></div>
                    <div className="text-xs font-medium text-slate-700">
                      Authorized Signature & Seal
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Date: ________________________
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
