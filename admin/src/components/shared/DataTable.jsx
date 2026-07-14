import React from 'react';

const DataTable = ({ columns, data, actions }) => {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            {columns.map((col, index) => (
              <th key={index} className="fw-semibold text-muted py-3">
                {col.header}
              </th>
            ))}
            {actions && <th className="fw-semibold text-muted py-3 text-end">Actions</th>}
          </tr>
        </thead>
        <tbody className="border-top-0">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-4 text-muted">
                No data available
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((col, colIndex) => (
                  <td key={colIndex} className="py-3">
                    {/* Access nested objects dynamically or use accessor function */}
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
                {actions && (
                  <td className="py-3 text-end">
                    {actions(row)}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;