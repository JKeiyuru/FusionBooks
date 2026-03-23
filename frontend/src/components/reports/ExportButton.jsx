// frontend/src/components/reports/ExportButton.jsx
import Button from '../ui/Button';
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';

const ExportButton = ({ data, filename, disabled }) => {
  const handleExport = () => {
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
    ];
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={disabled}
    >
      <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
      Export to CSV
    </Button>
  );
};

export default ExportButton;