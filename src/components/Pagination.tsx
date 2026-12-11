export interface PaginationProps {
  readonly currentPage: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;
  const first = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const last = Math.min(totalPages, first + 4);

  return (
    <nav className="pagination" aria-label="列表頁數">
      <span className="pagination-count">共 {totalItems} 筆，第 {currentPage} / {totalPages} 頁</span>
      <div className="pagination-buttons">
        <button type="button" className="secondary-button button-sm" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>上一頁</button>
        {Array.from({ length: last - first + 1 }, (_, index) => first + index).map((page) => (
          <button key={page} type="button" className={page === currentPage ? 'primary-button button-sm' : 'secondary-button button-sm'} aria-current={page === currentPage ? 'page' : undefined} onClick={() => onPageChange(page)}>{page}</button>
        ))}
        <button type="button" className="secondary-button button-sm" disabled={currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)}>下一頁</button>
      </div>
    </nav>
  );
}
