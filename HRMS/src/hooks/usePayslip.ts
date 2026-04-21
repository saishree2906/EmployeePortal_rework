
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/mockInterceptors';
import type { Payslip } from '../types/portal.types';

const PAYSLIPS_KEY = ['payslips'];


export function usePayslips() {
  return useQuery<Payslip[]>({
    queryKey: PAYSLIPS_KEY,
    queryFn: async () => {
      const res = await api.get('/payroll/payslips');
      if (!res.data) throw new Error('No payslip data returned');
      return res.data;
    },
  });
}


export function useDownloadPayslip() {
  // Use useState to ensure UI re-renders when download status changes
  const [isDownloading, setIsDownloading] = useState(false);

  async function download(payslipId: string, label: string): Promise<void> {
    if (isDownloading) return;

    setIsDownloading(true);
    try {
      // PRD Requirement: Fetch pre-generated PDF from backend [cite: 67]
      const res = await api.get(`/payroll/payslips/${payslipId}/download`, {
        responseType: 'blob', // Critical for handling PDF file streams
      });

      // Create a Blob from the PDF stream
      const blob = new Blob([res.data], { type: 'application/pdf' });

      // In mock mode, check if the data is valid before attempting download
      if (blob.size === 0) {
        console.info('[Mock] PDF download skipped — real file stream not provided by interceptor.');
        return;
      }

      // Generate a temporary URL for the blob
      const downloadUrl = window.URL.createObjectURL(blob);

      // Trigger browser download using a temporary anchor element [cite: 145]
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `Payslip_${label.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();

      // Cleanup to prevent memory leaks
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      // PRD Requirement: Failed requests must show an error state
      console.error('Payslip Download Error:', error);
      throw new Error('Failed to download payslip. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  }

  return { download, isDownloading };
}