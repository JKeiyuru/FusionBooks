// frontend/src/components/reports/ReportFilters.jsx
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

const ReportFilters = ({ filters, onFilterChange, onGenerate, onExport, isLoading }) => {
  const groupByOptions = [
    { value: 'day', label: 'By Day' },
    { value: 'week', label: 'By Week' },
    { value: 'month', label: 'By Month' },
    { value: 'year', label: 'By Year' },
  ];

  const formatOptions = [
    { value: 'json', label: 'JSON' },
    { value: 'csv', label: 'CSV' },
  ];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Input
          label="Start Date"
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={(e) => onFilterChange('startDate', e.target.value)}
        />
        
        <Input
          label="End Date"
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={(e) => onFilterChange('endDate', e.target.value)}
        />
        
        <Select
          label="Group By"
          options={groupByOptions}
          value={filters.groupBy}
          onChange={(e) => onFilterChange('groupBy', e.target.value)}
        />
        
        <Select
          label="Format"
          options={formatOptions}
          value={filters.format}
          onChange={(e) => onFilterChange('format', e.target.value)}
        />
      </div>
      
      <div className="flex space-x-3 mt-4">
        <Button
          variant="primary"
          onClick={onGenerate}
          isLoading={isLoading}
        >
          Generate Report
        </Button>
        <Button
          variant="outline"
          onClick={onExport}
          disabled={!onExport}
        >
          Export
        </Button>
      </div>
    </div>
  );
};

export default ReportFilters;