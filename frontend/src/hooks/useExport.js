// frontend/src/hooks/useExport.js
import { useState } from 'react';
import toast from 'react-hot-toast';

export const useExport = () => {
  const [isExporting, setIsExporting] = useState(false);

  const exportToCSV = (data, filename, headers = null) => {
    if (!data || data.length === 0) {
      toast.error('No data to export');
      return;
    }

    try {
      setIsExporting(true);
      
      // Use provided headers or extract from data
      const columns = headers || Object.keys(data[0]);
      
      // Create CSV rows
      const csvRows = [
        columns.join(','),
        ...data.map(row => 
          columns.map(header => {
            const value = header.split('.').reduce((obj, key) => obj?.[key], row);
            return JSON.stringify(value || '');
          }).join(',')
        )
      ];
      
      const csvString = csvRows.join('\n');
      const blob = new Blob([csvString], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}_${new Date().toISOString()}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success('Export completed successfully');
    } catch (error) {
      toast.error('Failed to export data');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const exportToJSON = (data, filename) => {
    if (!data) {
      toast.error('No data to export');
      return;
    }

    try {
      setIsExporting(true);
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}_${new Date().toISOString()}.json`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success('Export completed successfully');
    } catch (error) {
      toast.error('Failed to export data');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const print = (content, title = 'Print Document') => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          ${content}
          <script>
            window.print();
            setTimeout(() => window.close(), 500);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return {
    isExporting,
    exportToCSV,
    exportToJSON,
    print,
  };
};

export default useExport;