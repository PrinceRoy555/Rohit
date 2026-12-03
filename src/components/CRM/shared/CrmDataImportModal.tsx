import React, { useMemo, useState } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  CopyCheck
} from 'lucide-react';
import {
  CrmImportRowPreview,
  CrmImportTargetEntity
} from '../../../types/crm';
import {
  executeBatchCrmImport,
  ImportFieldMapping,
  parseDelimitedText,
  previewCrmImportRows
} from '../../../services/crmBusinessEngine';

interface CrmDataImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEntity?: CrmImportTargetEntity;
  onImportCompleted?: (summary: {
    imported: number;
    skippedDuplicates: number;
    invalidSkipped: number;
  }) => void;
}

const SAMPLE_CSV_TEMPLATE = `Name,Phone,Email,Service,Amount,Status,Type
Aarav Mehta,+91 9876543210,aarav@example.com,Brand Commercial Reel,18000,won,Paid Order
Neha Verma,9811223344,,YouTube Documentary Edit,12000,new,Potential Lead
Concept Studio Reel,+91 9000011111,demo@concept.test,Motion Graphics Demo,0,draft,Demo Work`;

export const CrmDataImportModal: React.FC<CrmDataImportModalProps> = ({
  isOpen,
  onClose,
  defaultEntity = 'leads',
  onImportCompleted
}) => {
  const [rawText, setRawText] = useState('');
  const [targetEntity, setTargetEntity] = useState<CrmImportTargetEntity>(defaultEntity);
  const [defaultClassification, setDefaultClassification] = useState<
    'paid_order' | 'potential_lead' | 'demo_work'
  >('potential_lead');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [markAsDemoSandbox, setMarkAsDemoSandbox] = useState(false);

  const [mapping, setMapping] = useState<ImportFieldMapping>({
    nameCol: 'Name',
    phoneCol: 'Phone',
    emailCol: 'Email',
    serviceCol: 'Service',
    amountCol: 'Amount',
    statusCol: 'Status',
    typeCol: 'Type'
  });

  const [isImporting, setIsImporting] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    imported: number;
    skippedDuplicates: number;
    invalidSkipped: number;
  } | null>(null);

  const parsed = useMemo(() => parseDelimitedText(rawText), [rawText]);

  const effectiveMapping = useMemo<ImportFieldMapping>(() => {
    const h = parsed.headers;
    const findMatch = (candidates: string[], fallback: string) =>
      h.find((col) => candidates.some((c) => col.toLowerCase().includes(c))) || fallback;
    return {
      nameCol: h.includes(mapping.nameCol) ? mapping.nameCol : findMatch(['name', 'client'], ''),
      phoneCol: h.includes(mapping.phoneCol) ? mapping.phoneCol : findMatch(['phone', 'mobile', 'whatsapp'], ''),
      emailCol: h.includes(mapping.emailCol) ? mapping.emailCol : findMatch(['email', 'mail'], ''),
      serviceCol: h.includes(mapping.serviceCol) ? mapping.serviceCol : findMatch(['service', 'package', 'work'], ''),
      amountCol: h.includes(mapping.amountCol) ? mapping.amountCol : findMatch(['amount', 'budget', 'price', 'total'], ''),
      statusCol: h.includes(mapping.statusCol) ? mapping.statusCol : findMatch(['status', 'stage'], ''),
      typeCol: mapping.typeCol && h.includes(mapping.typeCol) ? mapping.typeCol : findMatch(['type', 'category', 'kind'], '')
    };
  }, [parsed.headers, mapping]);

  const previews = useMemo<CrmImportRowPreview[]>(() => {
    if (parsed.rows.length === 0) return [];
    return previewCrmImportRows(
      parsed.rows,
      effectiveMapping,
      defaultClassification,
      targetEntity
    );
  }, [parsed.rows, effectiveMapping, defaultClassification, targetEntity]);

  const stats = useMemo(() => {
    const valid = previews.filter((p) => p.isValid && !p.isDuplicate).length;
    const duplicates = previews.filter((p) => p.isDuplicate).length;
    const invalid = previews.filter((p) => !p.isValid).length;
    return { valid, duplicates, invalid, total: previews.length };
  }, [previews]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
        setImportSummary(null);
      }
    };
    reader.readAsText(file);
  };

  const handleExecuteImport = async () => {
    if (previews.length === 0) return;
    setIsImporting(true);
    try {
      const result = await executeBatchCrmImport(previews, targetEntity, {
        skipDuplicates,
        markAsDemoSandbox
      });
      setImportSummary(result);
      if (onImportCompleted) onImportCompleted(result);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#1c2536] rounded-xl border border-[#dfe5ef] dark:border-[#232732] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#dfe5ef] dark:border-[#232732] flex items-center justify-between bg-slate-50/60 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#5d87ff]/10 dark:bg-[#5d87ff]/15 text-[#5d87ff] dark:text-[#5d87ff]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Smart CSV / Spreadsheet Importer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Paste from Excel or upload CSV, preview duplicate checks & classify Paid Orders vs Demo Work.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* Controls Row */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Import Into
              </label>
              <select
                value={targetEntity}
                onChange={(e) => setTargetEntity(e.target.value as CrmImportTargetEntity)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                <option value="leads">Leads Pipeline</option>
                <option value="clients">Client Accounts</option>
                <option value="projects">Client Projects</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Record Type
              </label>
              <select
                value={defaultClassification}
                onChange={(e) => setDefaultClassification(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                <option value="potential_lead">Potential Lead</option>
                <option value="paid_order">Paid Client Order</option>
                <option value="demo_work">Demo / Portfolio Work (Non-Revenue)</option>
              </select>
            </div>

            <div className="flex flex-col justify-end gap-1.5">
              <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={skipDuplicates}
                  onChange={(e) => setSkipDuplicates(e.target.checked)}
                  className="rounded text-[#5d87ff]"
                />
                <span>Skip Phone/Email Duplicates</span>
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={markAsDemoSandbox}
                  onChange={(e) => setMarkAsDemoSandbox(e.target.checked)}
                  className="rounded text-amber-600"
                />
                <span>Sandbox Test Tag (isDemo)</span>
              </label>
            </div>

            <div className="flex flex-col justify-end gap-1.5">
              <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload .CSV File</span>
                <input type="file" accept=".csv,.tsv,.txt" onChange={handleFileUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => {
                  setRawText(SAMPLE_CSV_TEMPLATE);
                  setImportSummary(null);
                }}
                className="text-[11px] font-semibold text-[#5d87ff] dark:text-[#5d87ff] hover:underline"
              >
                Load Synthetic Sample Format
              </button>
            </div>
          </div>

          {/* Paste CSV Textarea */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Paste Spreadsheet Data (CSV or Tab-Delimited)
            </label>
            <textarea
              rows={4}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setImportSummary(null);
              }}
              placeholder="Name,Phone,Email,Service,Amount,Status,Type"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px] text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25"
            />
          </div>

          {/* Column Mapping */}
          {parsed.headers.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                <span>Column Mapping ({parsed.headers.length} columns detected)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                {(['nameCol', 'phoneCol', 'emailCol', 'serviceCol', 'amountCol', 'statusCol'] as const).map(
                  (fieldKey) => (
                    <div key={fieldKey}>
                      <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-0.5">
                        {fieldKey.replace('Col', '')}
                      </label>
                      <select
                        value={effectiveMapping[fieldKey]}
                        onChange={(e) =>
                          setMapping((prev) => ({ ...prev, [fieldKey]: e.target.value }))
                        }
                        className="w-full px-2 py-1 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-[11px]"
                      >
                        <option value="">(Unmapped)</option>
                        {parsed.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Import Preview Table */}
          {previews.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">
                  Preview ({stats.total} rows):{' '}
                  <span className="text-emerald-600 dark:text-emerald-400">{stats.valid} Ready</span> ·{' '}
                  <span className="text-amber-600 dark:text-amber-400">{stats.duplicates} Duplicates</span> ·{' '}
                  <span className="text-rose-600 dark:text-rose-400">{stats.invalid} Invalid</span>
                </span>
              </div>
              <div className="max-h-56 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase text-[10px] sticky top-0">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Name</th>
                      <th className="py-2 px-3">Phone</th>
                      <th className="py-2 px-3">Service</th>
                      <th className="py-2 px-3 text-right">Amount (₹)</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Check</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {previews.map((row) => (
                      <tr key={row.rowIndex} className="bg-white dark:bg-[#1c2536]">
                        <td className="py-1.5 px-3 text-slate-400">{row.rowIndex}</td>
                        <td className="py-1.5 px-3 font-semibold text-slate-900 dark:text-white">
                          {row.normalizedName || '(Empty)'}
                        </td>
                        <td className="py-1.5 px-3 font-mono">{row.normalizedPhone || '—'}</td>
                        <td className="py-1.5 px-3">{row.service}</td>
                        <td className="py-1.5 px-3 text-right tabular-nums">
                          ₹{row.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-1.5 px-3 capitalize">
                          <span
                            className={`px-1.5 py-0.5 rounded font-semibold ${
                              row.recordClassification === 'demo_work'
                                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                                : row.recordClassification === 'paid_order'
                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                            }`}
                          >
                            {row.recordClassification.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-1.5 px-3">
                          {!row.isValid ? (
                            <span className="text-rose-600 dark:text-rose-400 font-semibold">
                              {row.validationErrors[0]}
                            </span>
                          ) : row.isDuplicate ? (
                            <span className="text-amber-600 dark:text-amber-400 font-semibold">
                              {row.duplicateReason}
                            </span>
                          ) : (
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Valid
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {importSummary && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-2 font-semibold">
              <CopyCheck className="w-4 h-4 shrink-0" />
              <span>
                Import Complete: {importSummary.imported} record(s) imported,{' '}
                {importSummary.skippedDuplicates} duplicates skipped,{' '}
                {importSummary.invalidSkipped} invalid skipped.
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#dfe5ef] dark:border-[#232732] bg-slate-50/60 dark:bg-slate-900/60 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            <span>Demo Work entries are segregated from commercial agency revenue.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isImporting || previews.length === 0 || (stats.valid === 0 && skipDuplicates)}
              onClick={handleExecuteImport}
              className="px-4 py-2 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              {isImporting ? 'Importing...' : `Import ${skipDuplicates ? stats.valid : stats.valid + stats.duplicates} Records`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
