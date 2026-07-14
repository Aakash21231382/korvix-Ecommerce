import React from 'react';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  const left = currentPage - delta;
  const right = currentPage + delta + 1;

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= left && i < right)) {
      pages.push(i);
    }
  }

  const rendered = [];
  let prev = null;
  for (const page of pages) {
    if (prev && page - prev > 1) rendered.push('...');
    rendered.push(page);
    prev = page;
  }

  return (
    <nav className="d-flex justify-content-center mt-4">
      <ul className="pagination mb-0" style={{ gap: 4 }}>
        <li className={`page-item${currentPage === 1 ? ' disabled' : ''}`}>
          <button className="page-link rounded-3 border-0 bg-white" style={{ fontSize: 13 }} onClick={() => onPageChange(currentPage - 1)}>
            ‹ Prev
          </button>
        </li>
        {rendered.map((p, i) =>
          p === '...' ? (
            <li key={`dot${i}`} className="page-item disabled">
              <span className="page-link border-0 bg-transparent">…</span>
            </li>
          ) : (
            <li key={p} className={`page-item${p === currentPage ? ' active' : ''}`}>
              <button
                className="page-link rounded-3 border-0"
                style={{ minWidth: 38, fontSize: 13, background: p === currentPage ? 'var(--primary)' : '#fff', color: p === currentPage ? '#fff' : 'var(--dark)' }}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            </li>
          )
        )}
        <li className={`page-item${currentPage === totalPages ? ' disabled' : ''}`}>
          <button className="page-link rounded-3 border-0 bg-white" style={{ fontSize: 13 }} onClick={() => onPageChange(currentPage + 1)}>
            Next ›
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
