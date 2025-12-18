import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useState } from 'react';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';

interface ExportButtonProps {
  data: any[];
  filename: string;
  sheetName: string;
  title: string;
  columns: { header: string; dataKey: string }[];
  formatData: (data: any[]) => any[];
}

export function ExportButton({
  data,
  filename,
  sheetName,
  title,
  columns,
  formatData,
}: ExportButtonProps) {
  const [showMenu, setShowMenu] = useState(false);

  const handleExportExcel = () => {
    const formattedData = formatData(data);
    exportToExcel(formattedData, filename, sheetName);
    setShowMenu(false);
  };

  const handleExportPDF = () => {
    const formattedData = formatData(data);
    exportToPDF(formattedData, columns, filename, title);
    setShowMenu(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-l from-green-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
      >
        <Download className="w-4 h-4" />
        <span>تصدير البيانات</span>
      </button>

      {showMenu && (
        <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          <button
            onClick={handleExportExcel}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-start rounded-t-lg"
          >
            <FileSpreadsheet className="w-5 h-5 text-green-600" />
            <span className="text-gray-700">تصدير Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-start rounded-b-lg"
          >
            <FileText className="w-5 h-5 text-red-600" />
            <span className="text-gray-700">تصدير PDF</span>
          </button>
        </div>
      )}
    </div>
  );
}
