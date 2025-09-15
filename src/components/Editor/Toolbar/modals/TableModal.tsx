import { useState } from 'react';

interface TableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (rows: number, cols: number) => void;
}

export default function TableModal({ isOpen, onClose, onInsert }: TableModalProps) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [hoveredRows, setHoveredRows] = useState(3);
  const [hoveredCols, setHoveredCols] = useState(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInsert(rows, cols);
    handleClose();
  };

  const handleClose = () => {
    setRows(3);
    setCols(3);
    setHoveredRows(3);
    setHoveredCols(3);
    onClose();
  };

  const handleGridClick = (r: number, c: number) => {
    setRows(r);
    setCols(c);
    setHoveredRows(r);
    setHoveredCols(c);
  };

  const handleGridHover = (r: number, c: number) => {
    setHoveredRows(r);
    setHoveredCols(c);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">표 삽입</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Grid Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                크기 선택 ({hoveredRows} × {hoveredCols})
              </label>
              <div className="grid grid-cols-8 gap-1 p-3 border border-gray-200 rounded-md w-fit">
                {Array.from({ length: 64 }, (_, i) => {
                  const row = Math.floor(i / 8) + 1;
                  const col = (i % 8) + 1;
                  const isSelected = row <= hoveredRows && col <= hoveredCols;

                  return (
                    <div
                      key={i}
                      className={`w-4 h-4 border border-gray-300 cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-500 border-blue-600' : 'bg-white hover:bg-gray-100'
                      }`}
                      onClick={() => handleGridClick(row, col)}
                      onMouseEnter={() => handleGridHover(row, col)}
                    />
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                마우스를 올려서 크기를 선택하거나 클릭하여 확정하세요.
              </p>
            </div>

            {/* Manual Input */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="rows" className="block text-sm font-medium text-gray-700 mb-1">
                  행 수
                </label>
                <input
                  type="number"
                  id="rows"
                  min="1"
                  max="20"
                  value={rows}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value >= 1 && value <= 20) {
                      setRows(value);
                      setHoveredRows(value);
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="cols" className="block text-sm font-medium text-gray-700 mb-1">
                  열 수
                </label>
                <input
                  type="number"
                  id="cols"
                  min="1"
                  max="10"
                  value={cols}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value >= 1 && value <= 10) {
                      setCols(value);
                      setHoveredCols(value);
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                미리보기
              </label>
              <div className="border border-gray-200 rounded-md overflow-hidden">
                <table className="w-full">
                  <tbody>
                    {Array.from({ length: Math.min(rows, 5) }, (_, rowIndex) => (
                      <tr key={rowIndex}>
                        {Array.from({ length: Math.min(cols, 5) }, (_, colIndex) => (
                          <td
                            key={colIndex}
                            className="border border-gray-200 p-2 text-center text-xs text-gray-400"
                          >
                            셀
                          </td>
                        ))}
                        {cols > 5 && (
                          <td className="border border-gray-200 p-2 text-center text-xs text-gray-400">
                            ...
                          </td>
                        )}
                      </tr>
                    ))}
                    {rows > 5 && (
                      <tr>
                        {Array.from({ length: Math.min(cols, 5) }, (_, colIndex) => (
                          <td
                            key={colIndex}
                            className="border border-gray-200 p-2 text-center text-xs text-gray-400"
                          >
                            ...
                          </td>
                        ))}
                        {cols > 5 && (
                          <td className="border border-gray-200 p-2 text-center text-xs text-gray-400">
                            ...
                          </td>
                        )}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              표 삽입
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}