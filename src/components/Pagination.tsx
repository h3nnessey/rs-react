// oxlint-disable max-lines-per-function
import { useState, type SubmitEventHandler } from 'react';
import { Link } from '@tanstack/react-router';

interface PaginationProps {
  page: number;
  totalPages: number;
  lastPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination = ({ page, totalPages, lastPage, onPageChange }: PaginationProps) => {
  const [currentPage, setCurrentPage] = useState(String(page));

  const handlePageChange: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();

    if (currentPage.trim() === '') return;

    const parsed = Number(currentPage);

    if (!Number.isFinite(parsed)) return;

    const nextPage = Math.max(1, Math.min(lastPage || 1, Math.floor(parsed)));
    setCurrentPage('');
    onPageChange(nextPage);
  };

  return (
    <div>
      {page > 1 ? (
        <Link to="/articles" search={(prev) => ({ ...prev, page: page - 1 })}>
          ←
        </Link>
      ) : (
        <button type="button" disabled>
          ←
        </button>
      )}

      <span>
        <b>{page}</b> / {totalPages || '…'}
      </span>

      {page < lastPage ? (
        <Link to="/articles" search={(prev) => ({ ...prev, page: page + 1 })}>
          →
        </Link>
      ) : (
        <button type="button" disabled>
          →
        </button>
      )}

      <form onSubmit={handlePageChange}>
        <input
          type="number"
          min={1}
          max={lastPage || 1}
          value={currentPage}
          onChange={(event) => setCurrentPage(event.target.value)}
        />
        <button type="submit" disabled={lastPage <= 1}>
          → page
        </button>
      </form>
    </div>
  );
};
