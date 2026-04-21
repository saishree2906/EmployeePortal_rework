// src/components/portal/PayslipDetailModal.tsx
import { useState } from 'react';
import { X, Download, Loader2, AlertCircle } from 'lucide-react';
import { useDownloadPayslip } from '../../hooks/usePayslip';
import type { Payslip } from '../../types/portal.types';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

interface Props {
  payslip: Payslip;
  onClose: () => void;
}

export default function PayslipDetailModal({ payslip, onClose }: Props) {
  const { download, isDownloading } = useDownloadPayslip();

  // FIX: Properly initialize useState to resolve the TS Symbol.iterator error
  const [error, setError] = useState<string | null>(null);

  const totalDeductions =
    payslip.deductions.pfDeduction +
    payslip.deductions.esiDeduction +
    payslip.deductions.tds;

  const handleDownload = async () => {
    try {
      setError(null);
      // PRD Compliance: Triggers the backend Smart Document Generator endpoint [cite: 67]
      await download(payslip.id, payslip.month);
    } catch (err: any) {
      // Acceptance Criterion 7: Visible error state for failed API calls
      setError(err.message || 'Download failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Payslip — {payslip.month}</h3>
            <p className="text-xs text-gray-400 mt-0.5">Official breakdown</p>
          </div>
          <div className="flex items-center gap-2">
            {/* PRD Compliance: Real-time feedback via loading states [cite: 28] */}
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isDownloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              {isDownloading ? 'Downloading...' : 'Download PDF'}
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Error State: Acceptance Criterion 7  */}
        {error && (
          <div className="m-5 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-xs">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {/* Breakdown Content: PRD §2.2.3 Two-column breakdown [cite: 64] */}
        <div className="grid grid-cols-2 divide-x divide-gray-100 p-5">
          {/* Earnings */}
          <div className="pr-5">
            <h4 className="text-[10px] font-bold text-green-700 uppercase tracking-widest mb-3">Earnings</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Basic</span>
                <span className="font-medium">{fmt(payslip.earnings.basic)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">HRA</span>
                <span className="font-medium">{fmt(payslip.earnings.hra)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Special Allowance</span>
                <span className="font-medium">{fmt(payslip.earnings.specialAllowance)}</span>
              </div>
            </div>
            <div className="flex justify-between mt-4 pt-2 border-t border-gray-50">
              <span className="text-xs font-bold text-green-700">Total</span>
              <span className="text-xs font-bold text-green-700">{fmt(payslip.grossPay)}</span>
            </div>
          </div>

          {/* Deductions */}
          <div className="pl-5">
            <h4 className="text-[10px] font-bold text-red-600 uppercase tracking-widest mb-3">Deductions</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">PF</span>
                <span className="font-medium text-red-500">-{fmt(payslip.deductions.pfDeduction)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">ESI</span>
                <span className="font-medium text-red-500">-{fmt(payslip.deductions.esiDeduction)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">TDS</span>
                <span className="font-medium text-red-500">-{fmt(payslip.deductions.tds)}</span>
              </div>
            </div>
            <div className="flex justify-between mt-4 pt-2 border-t border-gray-50">
              <span className="text-xs font-bold text-red-600">Total</span>
              <span className="text-xs font-bold text-red-600">-{fmt(totalDeductions)}</span>
            </div>
          </div>
        </div>

        {/* Footer: Net Pay View [cite: 64] */}
        <div className="px-5 py-4 bg-blue-50 border-t border-blue-100 flex justify-between items-center">
          <span className="text-xs font-bold text-blue-800 uppercase">Net Take-Home</span>
          <span className="text-lg font-bold text-blue-700">{fmt(payslip.netPay)}</span>
        </div>
      </div>
    </div>
  );
}