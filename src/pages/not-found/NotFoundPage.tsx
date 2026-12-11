import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../controller/navigation';

export function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className="page-section">
      <div className="state-box state-not-found" role="status">
        <h2 className="state-title">找不到資料</h2>
        <p className="state-description">找不到頁面「{pathname}」。</p>
        <p className="state-action">
          <Link to={ROUTES.factoryList} className="back-link">
            ← 返回工廠列表
          </Link>
        </p>
      </div>
    </section>
  );
}
