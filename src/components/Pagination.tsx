// oxlint-disable max-lines-per-function
import { useState, type SubmitEventHandler } from 'react';
import { Link } from '@tanstack/react-router';
import { MAX_OFFSET } from '../api';

interface PaginationProps {
  page: number;
  totalPages: number;
  lastPage: number;
  isLoading: boolean;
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
    <>
      {totalPages > lastPage && (
        <p className="warning">
          API limit: only the first {lastPage} of {totalPages} pages are available (offsets above{' '}
          {MAX_OFFSET} are rejected).
        </p>
      )}

      <div className="controls">
        {page > 1 ? (
          <Link className="btn" to="/articles" search={(prev) => ({ ...prev, page: page - 1 })}>
            ←
          </Link>
        ) : (
          <button className="btn" type="button" disabled>
            ←
          </button>
        )}

        <span className="page-info">
          <b>{page}</b> / {lastPage || '…'}
        </span>

        {page < lastPage ? (
          <Link className="btn" to="/articles" search={(prev) => ({ ...prev, page: page + 1 })}>
            →
          </Link>
        ) : (
          <button className="btn" type="button" disabled>
            →
          </button>
        )}

        <form className="jump" onSubmit={handlePageChange}>
          <input
            className="input jump-input"
            type="number"
            min={1}
            max={lastPage || 1}
            value={currentPage}
            onChange={(event) => setCurrentPage(event.target.value)}
          />
          <button className="btn" type="submit" disabled={lastPage <= 1}>
            → page
          </button>
        </form>
      </div>
    </>
  );
};
